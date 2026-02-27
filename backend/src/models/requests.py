from pydantic import BaseModel
from typing import Optional, List

class LoginReq(BaseModel):
    username: str
    password: str

class TickerReq(BaseModel):
    ticker: str
    region: str = "US"  # "US" or "IN"

class CommandReq(BaseModel):
    command: str          # e.g. "dcf", "lbo", "earnings"
    ticker: str
    context: Optional[str] = ""   # extra user notes

class EarningsReq(BaseModel):
    ticker: str
    quarter: Optional[str] = "latest"
    transcript: Optional[str] = ""  # paste raw transcript

class DealSourceReq(BaseModel):
    criteria: str         # e.g. "SaaS companies EBITDA > 20M"
    sector: Optional[str] = ""

class ICMemoReq(BaseModel):
    company: str
    deal_type: str = "buyout"   # buyout, growth, venture
    entry_multiple: Optional[float] = 10.0
    notes: Optional[str] = ""

class ClientReviewReq(BaseModel):
    client_name: str
    portfolio_value: Optional[float] = 1000000
    risk_profile: Optional[str] = "moderate"
    goals: Optional[str] = ""

class RebalanceReq(BaseModel):
    holdings: List[dict]    # [{ticker, weight, value}]
    target_allocation: Optional[dict] = None

class ScenarioReq(BaseModel):
    ticker: str
    scenario: str = "recession"  # recession, stagflation, rate_shock, soft_landing

class AgentDebateReq(BaseModel):
    ticker: str
    question: Optional[str] = "Should we invest?"

class CompsReq(BaseModel):
    ticker: str
    num_peers: Optional[int] = 5
