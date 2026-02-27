from fastapi import APIRouter, Depends
from src.auth.security import get_current_user
from src.models.requests import ClientReviewReq, RebalanceReq
from src.skills.wealth_skill import WEALTH_SKILL
from src.config import Config
from google import genai
import json

router = APIRouter()
client = genai.Client(api_key=Config.GEMINI_API_KEY)


@router.post("/client-review")
def client_review(req: ClientReviewReq, user: str = Depends(get_current_user)):
    prompt = f"""
{WEALTH_SKILL}

Prepare a client portfolio review for {req.client_name}.

PORTFOLIO VALUE: ${req.portfolio_value:,.0f}
RISK PROFILE: {req.risk_profile}
CLIENT GOALS: {req.goals or "Wealth preservation and growth"}

Return JSON:
{{
  "client_name":             str,
  "portfolio_summary":       str,
  "performance_review":      str,
  "asset_allocation_review": str,
  "rebalancing_suggestions": str,
  "tax_opportunities":       str,
  "planning_notes":          str,
  "action_items":            [str, str, str],
  "next_meeting_agenda":     str
}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    return json.loads(resp.text)


@router.post("/rebalance")
def rebalance_portfolio(req: RebalanceReq, user: str = Depends(get_current_user)):
    prompt = f"""
{WEALTH_SKILL}

Analyze this portfolio and recommend rebalancing trades.

CURRENT HOLDINGS: {json.dumps(req.holdings, indent=2)}
TARGET ALLOCATION: {json.dumps(req.target_allocation or {{}}, indent=2)}

Return JSON:
{{
  "drift_analysis":    str (which assets have drifted most),
  "trades_required":   [{{"action": "BUY/SELL", "ticker": str, "amount": str, "rationale": str}}],
  "tax_impact":        str,
  "priority_order":    str (which trades first),
  "net_result":        str (how portfolio looks post-rebalance)
}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    return json.loads(resp.text)
