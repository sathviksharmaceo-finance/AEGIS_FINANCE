from pydantic import BaseModel
from typing import List, Optional, Dict, Any

# ── Auth ──────────────────────────────────────────────
class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

# ── Macro ─────────────────────────────────────────────
class MacroPulse(BaseModel):
    fed_rate: float
    ten_year_yield: float
    two_year_yield: float
    yield_curve_spread: float   # 10Y - 2Y
    vix: float
    dxy: float
    sp500: float
    sp500_change_pct: float

# ── Core ──────────────────────────────────────────────
class CompanyProfile(BaseModel):
    ticker: str
    name: str
    sector: str
    market_cap_mm: float
    ev_mm: float
    revenue_mm: float
    ebitda_mm: float
    ebitda_margin_pct: float
    pe_ratio: Optional[float]
    ev_ebitda: Optional[float]

class CompsRow(BaseModel):
    ticker: str
    name: str
    market_cap_mm: float
    ev_ebitda: Optional[float]
    pe_ratio: Optional[float]
    revenue_growth_pct: Optional[float]
    ebitda_margin_pct: Optional[float]

class CompsResult(BaseModel):
    target: CompanyProfile
    peers: List[CompsRow]
    analysis: str           # Gemini narrative

# ── IB ────────────────────────────────────────────────
class UFCFRow(BaseModel):
    year: int
    revenue: float
    ebitda: float
    nopat: float
    ufcf: float

class DCFResult(BaseModel):
    ticker: str
    bridge: List[UFCFRow]
    sensitivity_matrix: List[Dict[str, Any]]
    implied_price: float
    current_price: float
    upside_pct: float
    wacc_used: float
    terminal_growth: float
    analysis: str           # Gemini narrative

class LBORow(BaseModel):
    year: int
    ebitda: float
    interest: float
    paydown: float
    end_debt: float

class LBOResult(BaseModel):
    ticker: str
    schedule: List[LBORow]
    entry_price_mm: float
    exit_price_mm: float
    irr: float
    moic: float
    analysis: str

class CIMResult(BaseModel):
    company: str
    executive_summary: str
    business_overview: str
    market_opportunity: str
    financial_highlights: str
    investment_thesis: str
    key_risks: str

# ── PE ────────────────────────────────────────────────
class ICMemoResult(BaseModel):
    company: str
    deal_type: str
    executive_summary: str
    company_overview: str
    market_analysis: str
    financial_analysis: str
    returns_analysis: str
    risk_factors: str
    recommendation: str

class DealSourceResult(BaseModel):
    criteria: str
    opportunities: List[Dict[str, str]]
    market_context: str

# ── Research ──────────────────────────────────────────
class EarningsResult(BaseModel):
    ticker: str
    quarter: str
    headline: str
    revenue_analysis: str
    earnings_analysis: str
    guidance_changes: str
    management_tone: str
    catalyst_watch: str
    recommendation: str

class CoverageResult(BaseModel):
    ticker: str
    rating: str             # BUY / HOLD / SELL
    price_target: float
    current_price: float
    upside_pct: float
    investment_thesis: str
    bull_case: str
    bear_case: str
    key_catalysts: str
    risks: str

# ── Wealth ────────────────────────────────────────────
class ClientReviewResult(BaseModel):
    client_name: str
    portfolio_summary: str
    performance_review: str
    rebalancing_suggestions: str
    tax_opportunities: str
    action_items: str

# ── Quant ─────────────────────────────────────────────
class MonteCarloResult(BaseModel):
    ticker: str
    var_95: float
    cvar_95: float
    vol_ann: float
    simulations: int
    interpretation: str

class ScenarioResult(BaseModel):
    ticker: str
    scenario: str
    base_dcf: float
    stressed_dcf: float
    impact_pct: float
    key_assumptions: List[str]
    narrative: str

# ── Agents ────────────────────────────────────────────
class AgentVerdict(BaseModel):
    agent: str              # "Damodaran" / "Graham" / "Quant"
    stance: str             # "BUY" / "HOLD" / "SELL"
    conviction: str         # "High" / "Medium" / "Low"
    core_argument: str
    key_metrics: Dict[str, Any]
    risks: str

class DebateResult(BaseModel):
    ticker: str
    question: str
    agents: List[AgentVerdict]
    consensus: str          # Where they agree
    disagreement: str       # Where they diverge
    final_synthesis: str
