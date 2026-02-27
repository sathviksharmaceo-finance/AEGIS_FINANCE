from fastapi import APIRouter, Depends
from src.auth.security import get_current_user
from src.models.requests import CompsReq, TickerReq
from src.data.market_feed import MarketFeed
from src.engines.comps_engine import CompsEngine
from src.engines.dcf_engine import DCFEngine
from src.data.macro_feed import MacroFeed
from google import genai
from src.config import Config
from src.skills.ib_skill import IB_SKILL
import json

router = APIRouter()
client = genai.Client(api_key=Config.GEMINI_API_KEY)

@router.post("/one-pager")
def get_one_pager(req: TickerReq, user: str = Depends(get_current_user)):
    feed = MarketFeed(req.ticker, req.region)
    fin  = feed.get_financials()

    prompt = f"""
{IB_SKILL}

Generate a professional one-page company profile for {req.ticker}.

LIVE DATA:
{json.dumps(fin, indent=2)}

Return JSON:
{{
  "company_name": str,
  "ticker": str,
  "sector": str,
  "headline": str (one compelling sentence about the company),
  "business_overview": str (2-3 sentences),
  "financial_snapshot": str (key metrics in prose),
  "competitive_position": str,
  "investment_highlights": [str, str, str],
  "key_risks": [str, str],
  "analyst_take": str (your assessment)
}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    return json.loads(resp.text)


@router.post("/comps")
def get_comps(req: CompsReq, user: str = Depends(get_current_user)):
    feed  = MarketFeed(req.ticker)
    peers = feed.get_peers(req.num_peers)
    table = CompsEngine.build_comps_table(req.ticker, peers)

    # Implied range from peer multiples
    peer_multiples = [r["ev_ebitda"] for r in table if not r["is_target"] and r["ev_ebitda"] > 0]
    target_fin = feed.get_financials()
    implied    = CompsEngine.compute_implied_range(target_fin["ebitda_mm"], peer_multiples)

    # Gemini narrative
    prompt = f"""
{IB_SKILL}
Analyze this comparable company table and write a 3-sentence analyst commentary.
Focus on: how the target trades vs peers, any notable premium/discount, and what it implies.

TABLE: {json.dumps(table, indent=2)}
IMPLIED RANGE: {json.dumps(implied, indent=2)}

Return JSON: {{"analysis": "your 3-sentence commentary"}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    narrative = json.loads(resp.text)

    return {
        "ticker":        req.ticker,
        "comps_table":   table,
        "implied_range": implied,
        "analysis":      narrative.get("analysis", "")
    }
