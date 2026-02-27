from google import genai
from src.config import Config
import json

class BaseAgent:
    def __init__(self, name: str, skill_prompt: str):
        self.name   = name
        self.client = genai.Client(api_key=Config.GEMINI_API_KEY)
        self.skill  = skill_prompt

    def analyze(self, ticker: str, financials: dict, question: str) -> dict:
        prompt = f"""
{self.skill}

COMPANY DATA:
{json.dumps(financials, indent=2)}

QUESTION: {question}

Respond ONLY with a JSON object containing:
{{
  "stance": "BUY" | "HOLD" | "SELL",
  "conviction": "High" | "Medium" | "Low",
  "core_argument": "2-3 sentence core thesis",
  "key_metrics": {{"metric_name": value}},
  "risks": "Key risks to this view",
  "price_target_note": "Brief comment on valuation"
}}
"""
        try:
            response = self.client.models.generate_content(
                model=Config.GEMINI_MODEL,
                contents=prompt,
                config={"response_mime_type": "application/json"}
            )
            data = json.loads(response.text)
            data["agent"] = self.name
            return data
        except Exception as e:
            return {
                "agent":         self.name,
                "stance":        "HOLD",
                "conviction":    "Low",
                "core_argument": f"Analysis unavailable: {str(e)}",
                "key_metrics":   {},
                "risks":         "Data error",
                "price_target_note": "N/A"
            }
