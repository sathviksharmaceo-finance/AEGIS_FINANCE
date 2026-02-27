from fastapi import APIRouter, Depends
from src.auth.security import get_current_user
from src.models.requests import AgentDebateReq
from src.data.market_feed import MarketFeed
from src.agents.damodaran_agent import DamodaranAgent
from src.agents.graham_agent import GrahamAgent
from src.agents.quant_agent import QuantAgent
from src.skills.core_skill import CORE_SKILL
from src.config import Config
from google import genai
import json
import concurrent.futures

router = APIRouter()
client = genai.Client(api_key=Config.GEMINI_API_KEY)


@router.post("/debate")
def agent_debate(req: AgentDebateReq, user: str = Depends(get_current_user)):
    feed = MarketFeed(req.ticker)
    fin  = feed.get_financials()

    # Run all three agents in parallel
    damodaran = DamodaranAgent()
    graham    = GrahamAgent()
    quant     = QuantAgent()

    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:
        futures = {
            executor.submit(damodaran.analyze, req.ticker, fin, req.question): "damodaran",
            executor.submit(graham.analyze,    req.ticker, fin, req.question): "graham",
            executor.submit(quant.analyze,     req.ticker, fin, req.question): "quant",
        }
        results = {}
        for future in concurrent.futures.as_completed(futures):
            key = futures[future]
            results[key] = future.result()

    agents = [results["damodaran"], results["graham"], results["quant"]]

    # Synthesis prompt
    stances = [a.get("stance") for a in agents]
    prompt = f"""
{CORE_SKILL}

Three investment agents have analyzed {req.ticker}:

DAMODARAN: {json.dumps(results["damodaran"], indent=2)}
GRAHAM:    {json.dumps(results["graham"], indent=2)}
QUANT:     {json.dumps(results["quant"], indent=2)}

Synthesize their views. Return JSON:
{{
  "consensus":       str (where all three agree),
  "disagreement":    str (where they diverge and why),
  "final_synthesis": str (your integrated 3-sentence conclusion),
  "overall_stance":  "BUY" | "HOLD" | "SELL"
}}
"""
    resp = client.models.generate_content(
        model=Config.GEMINI_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )
    synthesis = json.loads(resp.text)

    return {
        "ticker":          req.ticker,
        "question":        req.question,
        "agents":          agents,
        "consensus":       synthesis.get("consensus", ""),
        "disagreement":    synthesis.get("disagreement", ""),
        "final_synthesis": synthesis.get("final_synthesis", ""),
        "overall_stance":  synthesis.get("overall_stance", "HOLD"),
        "financials":      fin,
    }
