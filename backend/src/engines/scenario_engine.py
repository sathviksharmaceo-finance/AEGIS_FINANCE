from typing import Dict
from src.engines.dcf_engine import DCFEngine

SCENARIOS = {
    "soft_landing": {
        "label":          "Soft Landing",
        "revenue_shock":  0.0,
        "margin_shock":   0.0,
        "wacc_shock":     0.0,
        "growth_shock":   0.0,
        "description":    "Fed achieves 2% inflation without recession. Baseline case."
    },
    "recession": {
        "label":          "Hard Recession",
        "revenue_shock":  -0.15,   # -15% revenue
        "margin_shock":   -0.04,   # -4pp margin compression
        "wacc_shock":     +0.015,  # +150bps WACC from credit spread widening
        "growth_shock":   -0.01,   # lower terminal growth
        "description":    "GDP contracts 2%, unemployment spikes, credit tightens."
    },
    "stagflation": {
        "label":          "Stagflation",
        "revenue_shock":  -0.05,
        "margin_shock":   -0.06,   # cost inflation eats margins
        "wacc_shock":     +0.02,
        "growth_shock":   -0.005,
        "description":    "High inflation + stagnant growth. Margins crushed by input costs."
    },
    "rate_shock": {
        "label":          "Rate Shock",
        "revenue_shock":  -0.08,
        "margin_shock":   -0.02,
        "wacc_shock":     +0.03,   # +300bps rate spike
        "growth_shock":   -0.005,
        "description":    "Fed forced to hike sharply. Discount rates surge, valuations collapse."
    },
}

class ScenarioEngine:
    @staticmethod
    def stress_test(
        ticker: str,
        base_revenue_mm: float,
        base_margin: float,
        base_wacc: float,
        base_growth: float,
        scenario_key: str = "recession"
    ) -> Dict:
        s = SCENARIOS.get(scenario_key, SCENARIOS["recession"])

        stressed_revenue = base_revenue_mm * (1 + s["revenue_shock"])
        stressed_margin  = max(0.05, base_margin + s["margin_shock"])
        stressed_wacc    = base_wacc   + s["wacc_shock"]
        stressed_growth  = max(0.005,  base_growth + s["growth_shock"])

        # Base DCF terminal value proxy
        base_bridge    = DCFEngine.build_ufcf_bridge(base_revenue_mm, base_growth, base_margin)
        stressed_bridge = DCFEngine.build_ufcf_bridge(stressed_revenue, stressed_growth, stressed_margin)

        base_tv    = (base_bridge[-1]["ufcf"] * (1 + base_growth)) / (base_wacc - base_growth)
        stressed_tv = (stressed_bridge[-1]["ufcf"] * (1 + stressed_growth)) / (stressed_wacc - stressed_growth)
        impact_pct = round(((stressed_tv - base_tv) / abs(base_tv)) * 100, 1) if base_tv != 0 else 0

        return {
            "ticker":           ticker,
            "scenario":         s["label"],
            "description":      s["description"],
            "base_tv_mm":       round(base_tv, 1),
            "stressed_tv_mm":   round(stressed_tv, 1),
            "impact_pct":       impact_pct,
            "assumptions": {
                "revenue_shock_pct": s["revenue_shock"] * 100,
                "margin_shock_pp":   s["margin_shock"] * 100,
                "wacc_shock_bps":    s["wacc_shock"] * 10000,
                "stressed_wacc":     round(stressed_wacc * 100, 2),
                "stressed_growth":   round(stressed_growth * 100, 2),
            }
        }
