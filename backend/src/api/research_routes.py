from fastapi import APIRouter, Depends
from src.auth.security import get_current_user
from src.models.requests import EarningsReq, TickerReq
from src.data.market_feed import MarketFeed
from src.skills.research_skill import RESEARCH_SKILL
from src.config import Config
from google import genai
import json

router = APIRouter()
client = genai.Client(api_key=Config.GEMINI_API_KEY)


@router.post("/earnings")
def analyze_earnings(req: EarningsReq, user: str = Depends(get_current_user)):
    feed = MarketFeed(req.ticker)
    fin  = feed.get_financials()

    prompt = f"""
{RESEARCH_SKILL}

Write a post-earnings analysis for {req.ticker} ({req.quarter}).

LIVE FINANCIALS: {json.dumps(fin, indent=2)}
TRANSCRIPT EXCERPT (if provided): {req.transcript or "Not provided — use available data"}

Return JSON:
{{
  "ticker":            str,
  "quarter":           str,
  "headline":          str (one-line: beat/miss/in-line + reaction),
  "revenue_analysis":  str,
  "earnings_analysis": str,
  "margin_analysis":   str,
  "guidance_changes":  str (most important section),
  "management_tone":   str (confident/cautious/defensive + evidence),
  "catalyst_watch":    str (what to monitor next quarter),
  "rating":            "BUY" | "NEUTRAL" | "UNDERWEIGHT",
  "price_target":      float,
  "rationale":         str
}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    return json.loads(resp.text)


@router.post("/coverage")
def initiate_coverage(req: TickerReq, user: str = Depends(get_current_user)):
    feed = MarketFeed(req.ticker)
    fin  = feed.get_financials()
    hist = feed.get_history("1y")
    returns = hist["Close"].pct_change().dropna() if hist is not None else None
    vol_ann = float(returns.std() * (252 ** 0.5) * 100) if returns is not None else 0

    prompt = f"""
{RESEARCH_SKILL}

Initiate equity research coverage on {req.ticker}.

LIVE FINANCIALS: {json.dumps(fin, indent=2)}
ANNUALIZED VOLATILITY: {round(vol_ann, 1)}%

Return JSON:
{{
  "ticker":            str,
  "company_name":      str,
  "rating":            "BUY" | "NEUTRAL" | "UNDERWEIGHT",
  "price_target":      float,
  "current_price":     float,
  "upside_pct":        float,
  "investment_thesis": str (3 core reasons),
  "bull_case":         {{ "target": float, "probability": str, "scenario": str }},
  "base_case":         {{ "target": float, "probability": str, "scenario": str }},
  "bear_case":         {{ "target": float, "probability": str, "scenario": str }},
  "key_catalysts":     [str, str, str],
  "key_risks":         [str, str, str],
  "valuation_summary": str
}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    return json.loads(resp.text)


@router.post("/morning-note")
def get_morning_note(req: TickerReq, user: str = Depends(get_current_user)):
    feed = MarketFeed(req.ticker)
    fin  = feed.get_financials()

    prompt = f"""
{RESEARCH_SKILL}

Write a pre-market morning note for {req.ticker}.

LIVE DATA: {json.dumps(fin, indent=2)}

Return JSON:
{{
  "ticker":         str,
  "date":           "Today",
  "headline":       str (what matters today),
  "overnight":      str (overnight developments),
  "key_levels":     str (price levels to watch),
  "catalyst_today": str (any scheduled events),
  "trade_idea":     str (tactical view for the session),
  "risk":           str (what could go wrong today)
}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    return json.loads(resp.text)
