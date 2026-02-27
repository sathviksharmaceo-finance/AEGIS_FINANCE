import yfinance as yf
from typing import Dict

# Yahoo Finance tickers for macro indicators
MACRO_TICKERS = {
    "ten_year":  "^TNX",    # 10-Year Treasury Yield
    "two_year":  "^IRX",    # 2-Year Treasury (13-week proxy)
    "vix":       "^VIX",    # CBOE Volatility Index
    "dxy":       "DX-Y.NYB",# US Dollar Index
    "sp500":     "^GSPC",   # S&P 500
    "gold":      "GC=F",    # Gold Futures
    "oil":       "CL=F",    # Crude Oil Futures
}

class MacroFeed:
    @staticmethod
    def get_pulse() -> Dict:
        """
        Fetches live macro indicators.
        Returns a clean dict for the frontend MacroStrip.
        """
        results = {}
        for key, yf_ticker in MACRO_TICKERS.items():
            try:
                t = yf.Ticker(yf_ticker)
                hist = t.history(period="5d")
                if not hist.empty:
                    latest = hist["Close"].iloc[-1]
                    prev   = hist["Close"].iloc[-2] if len(hist) > 1 else latest
                    change_pct = ((latest - prev) / prev * 100) if prev != 0 else 0
                    results[key] = {
                        "value": round(latest, 2),
                        "change_pct": round(change_pct, 2)
                    }
                else:
                    results[key] = {"value": 0.0, "change_pct": 0.0}
            except Exception:
                results[key] = {"value": 0.0, "change_pct": 0.0}

        # Yield curve spread: 10Y - 2Y (recession signal)
        ten  = results.get("ten_year", {}).get("value", 0)
        two  = results.get("two_year", {}).get("value", 0)
        spread = round(ten - two, 2)
        inverted = spread < 0

        return {
            "ten_year_yield":    results.get("ten_year", {}),
            "two_year_yield":    results.get("two_year", {}),
            "yield_curve_spread": {
                "value": spread,
                "inverted": inverted,
                "signal": "RECESSION RISK" if inverted else "NORMAL"
            },
            "vix":   results.get("vix", {}),
            "dxy":   results.get("dxy", {}),
            "sp500": results.get("sp500", {}),
            "gold":  results.get("gold", {}),
            "oil":   results.get("oil", {}),
        }

    @staticmethod
    def get_risk_free_rate() -> float:
        """Returns current 10Y Treasury yield for WACC calculation"""
        try:
            t = yf.Ticker("^TNX")
            hist = t.history(period="5d")
            if not hist.empty:
                return round(hist["Close"].iloc[-1] / 100, 4)
        except Exception:
            pass
        return 0.043  # fallback ~4.3%
