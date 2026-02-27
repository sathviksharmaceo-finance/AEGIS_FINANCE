from fastapi import APIRouter, Depends
from src.auth.security import get_current_user
from src.models.requests import ICMemoReq, DealSourceReq, TickerReq
from src.data.market_feed import MarketFeed
from src.skills.pe_skill import PE_SKILL
from src.config import Config
from google import genai
import json

router = APIRouter()
client = genai.Client(api_key=Config.GEMINI_API_KEY)


@router.post("/ic-memo")
def get_ic_memo(req: ICMemoReq, user: str = Depends(get_current_user)):
    feed = MarketFeed(req.company)
    fin  = feed.get_financials()

    prompt = f"""
{PE_SKILL}

Generate a full Investment Committee Memo for {req.company}.

DEAL TYPE: {req.deal_type}
ENTRY MULTIPLE: {req.entry_multiple}x EBITDA
LIVE FINANCIALS: {json.dumps(fin, indent=2)}
ADDITIONAL CONTEXT: {req.notes}

Return JSON:
{{
  "company":            str,
  "deal_type":          str,
  "recommendation":     "BUY" | "PASS",
  "conviction":         "High" | "Medium" | "Low",
  "executive_summary":  str,
  "company_overview":   str,
  "market_analysis":    str,
  "financial_analysis": str,
  "returns_analysis":   str,
  "risk_factors":       str,
  "conclusion":         str
}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    return json.loads(resp.text)


@router.post("/source")
def source_deals(req: DealSourceReq, user: str = Depends(get_current_user)):
    prompt = f"""
{PE_SKILL}

You are sourcing private equity deal opportunities.

CRITERIA: {req.criteria}
SECTOR FOCUS: {req.sector if req.sector else "All sectors"}

Generate 5 hypothetical deal opportunities that match these criteria.
For each, provide realistic but illustrative data.

Return JSON:
{{
  "criteria":      str,
  "opportunities": [
    {{
      "company_type":    str,
      "sector":          str,
      "size":            str (revenue/EBITDA range),
      "thesis":          str (why attractive),
      "entry_multiple":  str,
      "return_potential": str,
      "key_risk":        str
    }}
  ],
  "market_context": str (current PE market commentary)
}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    return json.loads(resp.text)


@router.post("/diligence")
def get_diligence(req: TickerReq, user: str = Depends(get_current_user)):
    feed = MarketFeed(req.ticker)
    fin  = feed.get_financials()

    prompt = f"""
{PE_SKILL}

Run a due diligence checklist for {req.ticker}.

FINANCIALS: {json.dumps(fin, indent=2)}

Return JSON:
{{
  "company": str,
  "overall_assessment": "GREEN" | "AMBER" | "RED",
  "commercial_dd":  {{ "score": int (1-10), "findings": str, "flags": [str] }},
  "financial_dd":   {{ "score": int (1-10), "findings": str, "flags": [str] }},
  "operational_dd": {{ "score": int (1-10), "findings": str, "flags": [str] }},
  "management_dd":  {{ "score": int (1-10), "findings": str, "flags": [str] }},
  "key_questions":  [str, str, str],
  "recommendation": str
}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    return json.loads(resp.text)
