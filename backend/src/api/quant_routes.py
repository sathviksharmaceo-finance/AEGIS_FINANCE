from fastapi import APIRouter, Depends
from src.auth.security import get_current_user
from src.models.requests import TickerReq, ScenarioReq
from src.data.market_feed import MarketFeed
from src.data.macro_feed import MacroFeed
from src.engines.risk_engine import RiskEngine
from src.engines.scenario_engine import ScenarioEngine
from src.skills.quant_skill import QUANT_SKILL
from src.config import Config
from google import genai
import json

router = APIRouter()
client = genai.Client(api_key=Config.GEMINI_API_KEY)


@router.post("/montecarlo")
def monte_carlo(req: TickerReq, user: str = Depends(get_current_user)):
    feed    = MarketFeed(req.ticker, req.region)
    fin     = feed.get_financials()
    hist    = feed.get_history("2y")

    if hist is None:
        return {"error": "Insufficient historical data"}

    returns = hist["Close"].pct_change().dropna()
    result  = RiskEngine.run_monte_carlo(returns)

    prompt = f"""
{QUANT_SKILL}

Monte Carlo risk analysis for {req.ticker}:

RESULTS: {json.dumps(result, indent=2)}
FINANCIALS: {json.dumps(fin, indent=2)}

Write a 3-sentence risk interpretation for a portfolio manager.
Return JSON: {{"interpretation": "your commentary"}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    narrative = json.loads(resp.text)

    return {
        "ticker":         req.ticker,
        "var_95":         result["var_95"],
        "cvar_95":        result["cvar_95"],
        "vol_ann":        result["vol_ann"],
        "simulations":    result["simulations"],
        "interpretation": narrative.get("interpretation", "")
    }


@router.post("/stress-test")
def stress_test(req: ScenarioReq, user: str = Depends(get_current_user)):
    feed  = MarketFeed(req.ticker)
    fin   = feed.get_financials()
    rfr   = MacroFeed.get_risk_free_rate()

    rev_mm  = fin["revenue_mm"]
    margin  = fin["ebitda_mm"] / rev_mm if rev_mm > 0 else 0.2
    wacc    = 0.10
    growth  = 0.025

    result = ScenarioEngine.stress_test(
        ticker=req.ticker,
        base_revenue_mm=rev_mm,
        base_margin=margin,
        base_wacc=wacc,
        base_growth=growth,
        scenario_key=req.scenario
    )
    return result


@router.post("/var")
def value_at_risk(req: TickerReq, user: str = Depends(get_current_user)):
    feed    = MarketFeed(req.ticker, req.region)
    hist    = feed.get_history("1y")

    if hist is None:
        return {"error": "Insufficient data"}

    returns = hist["Close"].pct_change().dropna()
    return {
        "ticker": req.ticker,
        **RiskEngine.run_monte_carlo(returns, simulations=50000)
    }
