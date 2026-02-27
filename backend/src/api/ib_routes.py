from fastapi import APIRouter, Depends
from src.auth.security import get_current_user
from src.models.requests import TickerReq, ICMemoReq
from src.data.market_feed import MarketFeed
from src.data.macro_feed import MacroFeed
from src.engines.dcf_engine import DCFEngine
from src.engines.lbo_engine import LBOEngine
from src.skills.ib_skill import IB_SKILL
from src.config import Config
from google import genai
import json

router = APIRouter()
client = genai.Client(api_key=Config.GEMINI_API_KEY)


@router.post("/dcf")
def get_dcf(req: TickerReq, user: str = Depends(get_current_user)):
    feed = MarketFeed(req.ticker, req.region)
    fin  = feed.get_financials()
    rfr  = MacroFeed.get_risk_free_rate()

    # Live WACC using beta from yfinance
    wacc = DCFEngine.compute_wacc(
        beta=fin.get("beta", 1.0),
        risk_free_rate=rfr
    )

    rev_mm        = fin["revenue_mm"]
    ebitda_margin = fin["ebitda_mm"] / rev_mm if rev_mm > 0 else 0.2
    growth        = 0.06   # default assumption

    bridge  = DCFEngine.build_ufcf_bridge(rev_mm, growth, ebitda_margin, wacc=wacc if wacc > 0.05 else 0.10)
    matrix  = DCFEngine.sensitivity_matrix(bridge[-1]["ufcf"], wacc, 0.025)

    # Terminal value → implied EV (simplified)
    terminal_ufcf = bridge[-1]["ufcf"]
    g             = 0.025
    terminal_val  = (terminal_ufcf * (1 + g)) / (wacc - g) if wacc > g else 0
    implied_price = fin["current_price"] * (terminal_val / fin["ev_mm"]) if fin["ev_mm"] > 0 else 0
    upside        = ((implied_price - fin["current_price"]) / fin["current_price"] * 100) if fin["current_price"] > 0 else 0

    # Gemini narrative
    prompt = f"""
{IB_SKILL}

You have just run a DCF model on {req.ticker}.

LIVE FINANCIALS: {json.dumps(fin, indent=2)}
UFCF BRIDGE: {json.dumps(bridge, indent=2)}
WACC USED: {wacc}
RISK-FREE RATE: {rfr}
IMPLIED PRICE: {round(implied_price, 2)}
CURRENT PRICE: {fin["current_price"]}
UPSIDE: {round(upside, 1)}%

Write a 4-sentence DCF analyst commentary covering:
1. Key assumptions and why
2. What the sensitivity matrix reveals
3. Bull/bear case based on WACC/growth range
4. Overall verdict

Return JSON: {{"analysis": "your commentary"}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    narrative = json.loads(resp.text)

    return {
        "ticker":          req.ticker,
        "bridge":          bridge,
        "sensitivity":     matrix,
        "wacc_used":       round(wacc, 4),
        "risk_free_rate":  rfr,
        "implied_price":   round(implied_price, 2),
        "current_price":   fin["current_price"],
        "upside_pct":      round(upside, 1),
        "financials":      fin,
        "analysis":        narrative.get("analysis", "")
    }


@router.post("/lbo")
def get_lbo(req: TickerReq, user: str = Depends(get_current_user)):
    feed   = MarketFeed(req.ticker, req.region)
    fin    = feed.get_financials()
    ebitda = fin["ebitda_mm"] if fin["ebitda_mm"] > 0 else 100

    schedule, irr, moic = LBOEngine.run_waterfall(ebitda)

    prompt = f"""
{IB_SKILL}

LBO model completed for {req.ticker}.

FINANCIALS: {json.dumps(fin, indent=2)}
SCHEDULE: {json.dumps(schedule, indent=2)}
IRR: {irr}%  |  MOIC: {moic}x

Write a 3-sentence LBO commentary:
1. Is this a good LBO candidate? Why?
2. What drives the returns?
3. Key risks to the thesis.

Return JSON: {{"analysis": "your commentary"}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    narrative = json.loads(resp.text)

    return {
        "ticker":   req.ticker,
        "schedule": schedule,
        "irr":      irr,
        "moic":     moic,
        "financials": fin,
        "analysis": narrative.get("analysis", "")
    }


@router.post("/cim")
def get_cim(req: TickerReq, user: str = Depends(get_current_user)):
    feed = MarketFeed(req.ticker, req.region)
    fin  = feed.get_financials()

    prompt = f"""
{IB_SKILL}

Draft a Confidential Information Memorandum (CIM) for {req.ticker}.

LIVE DATA: {json.dumps(fin, indent=2)}

Return JSON:
{{
  "company":              str,
  "executive_summary":    str (compelling 2-paragraph overview),
  "business_overview":    str (business model, products, customers),
  "market_opportunity":   str (TAM, growth drivers, competitive position),
  "financial_highlights": str (revenue, EBITDA, growth, margins),
  "investment_thesis":    str (why this is an attractive opportunity),
  "key_risks":            str (honest risk assessment)
}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    return json.loads(resp.text)
