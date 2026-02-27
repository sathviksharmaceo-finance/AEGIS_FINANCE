import yfinance as yf
from typing import List, Dict

class CompsEngine:
    @staticmethod
    def build_comps_table(target_ticker: str, peers: List[str]) -> List[Dict]:
        """
        Builds a comparable company analysis table.
        Returns EV/EBITDA, P/E, EV/Revenue, growth for all companies.
        """
        all_tickers = [target_ticker] + peers
        rows = []

        for ticker in all_tickers:
            try:
                info = yf.Ticker(ticker).info
                rev      = info.get("totalRevenue", 0) or 0
                ebitda   = info.get("ebitda", 0) or 0
                mkt_cap  = info.get("marketCap", 0) or 0
                debt     = info.get("totalDebt", 0) or 0
                cash     = info.get("totalCash", 0) or 0
                ev       = mkt_cap + debt - cash

                rows.append({
                    "ticker":              ticker,
                    "name":                info.get("shortName", ticker),
                    "market_cap_mm":       round(mkt_cap / 1e6, 1),
                    "ev_mm":               round(ev / 1e6, 1),
                    "revenue_mm":          round(rev / 1e6, 1),
                    "ebitda_mm":           round(ebitda / 1e6, 1),
                    "ebitda_margin_pct":   round((ebitda/rev*100) if rev > 0 else 0, 1),
                    "ev_ebitda":           round((ev/ebitda) if ebitda > 0 else 0, 1),
                    "ev_revenue":          round((ev/rev) if rev > 0 else 0, 1),
                    "pe_ratio":            round(info.get("trailingPE", 0) or 0, 1),
                    "revenue_growth_pct":  round((info.get("revenueGrowth", 0) or 0) * 100, 1),
                    "is_target":           ticker == target_ticker,
                })
            except Exception:
                continue

        return rows

    @staticmethod
    def compute_implied_range(
        target_ebitda_mm: float,
        peer_ev_ebitda_list: List[float]
    ) -> Dict:
        """
        Derives implied EV range from peer multiples.
        25th/75th percentile bracket = the football field.
        """
        import numpy as np
        valid = [x for x in peer_ev_ebitda_list if x and x > 0]
        if not valid:
            return {}

        p25  = float(np.percentile(valid, 25))
        p75  = float(np.percentile(valid, 75))
        med  = float(np.median(valid))

        return {
            "multiple_low":  round(p25, 1),
            "multiple_mid":  round(med, 1),
            "multiple_high": round(p75, 1),
            "implied_ev_low_mm":  round(target_ebitda_mm * p25, 1),
            "implied_ev_mid_mm":  round(target_ebitda_mm * med, 1),
            "implied_ev_high_mm": round(target_ebitda_mm * p75, 1),
        }
