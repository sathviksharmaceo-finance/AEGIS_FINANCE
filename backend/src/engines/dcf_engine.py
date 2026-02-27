import numpy as np
from typing import List, Dict

class DCFEngine:
    @staticmethod
    def build_ufcf_bridge(
        revenue_mm: float,
        growth_rate: float,
        ebitda_margin: float,
        tax_rate: float = 0.21,
        capex_pct: float = 0.04,
        nwc_pct: float = 0.01,
        years: int = 5,
        wacc: float = 0.10
    ) -> List[Dict]:
        """
        Goldman Sachs standard UFCF bridge.
        Revenue → EBITDA → EBIT → NOPAT → UFCF
        """
        projections = []
        curr_rev = revenue_mm

        for y in range(1, years + 1):
            curr_rev *= (1 + growth_rate)
            ebitda   = curr_rev * ebitda_margin
            da       = curr_rev * 0.035          # D&A ~3.5% of revenue
            ebit     = ebitda - da
            nopat    = ebit * (1 - tax_rate)
            capex    = curr_rev * capex_pct
            d_nwc    = curr_rev * nwc_pct
            ufcf     = nopat + da - capex - d_nwc

            projections.append({
                "year":    y,
                "revenue": round(curr_rev, 2),
                "ebitda":  round(ebitda, 2),
                "ebit":    round(ebit, 2),
                "nopat":   round(nopat, 2),
                "da":      round(da, 2),
                "capex":   round(capex, 2),
                "ufcf":    round(ufcf, 2),
            })
        return projections

    @staticmethod
    def sensitivity_matrix(
        terminal_ufcf: float,
        wacc_base: float,
        g_base: float
    ) -> List[Dict]:
        """
        5×5 sensitivity table: WACC vs Terminal Growth Rate
        (The Football Field)
        """
        wacc_range = np.linspace(wacc_base - 0.02, wacc_base + 0.02, 5)
        g_range    = np.linspace(g_base - 0.01,    g_base + 0.01,    5)

        matrix = []
        for g in g_range:
            row = {"growth": f"{round(g * 100, 2)}%"}
            for w in wacc_range:
                if w <= g:
                    row[f"{round(w*100,1)}%"] = "N/A"
                else:
                    # Gordon Growth terminal value
                    tv = (terminal_ufcf * (1 + g)) / (w - g)
                    row[f"{round(w*100,1)}%"] = round(tv, 2)
            matrix.append(row)
        return matrix

    @staticmethod
    def compute_wacc(
        beta: float,
        risk_free_rate: float,
        market_premium: float = 0.055,
        debt_ratio: float = 0.3,
        cost_of_debt: float = 0.05,
        tax_rate: float = 0.21
    ) -> float:
        """CAPM-based WACC"""
        cost_of_equity = risk_free_rate + beta * market_premium
        equity_ratio   = 1 - debt_ratio
        wacc = (equity_ratio * cost_of_equity) + (debt_ratio * cost_of_debt * (1 - tax_rate))
        return round(wacc, 4)
