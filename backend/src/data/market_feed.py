import yfinance as yf
import pandas as pd
from typing import Optional

class MarketFeed:
    def __init__(self, ticker: str, region: str = "US"):
        self.raw_ticker = ticker
        self.ticker = self._normalize(ticker, region)
        self.stock = yf.Ticker(self.ticker)

    def _normalize(self, ticker: str, region: str) -> str:
        ticker = ticker.upper().strip()
        if region == "IN" and not (ticker.endswith(".NS") or ticker.endswith(".BO")):
            return f"{ticker}.NS"
        if region == "US" and ticker.endswith(".NS"):
            return ticker.replace(".NS", "")
        return ticker

    def get_info(self) -> dict:
        try:
            return self.stock.info or {}
        except Exception:
            return {}

    def get_history(self, period: str = "2y") -> Optional[pd.DataFrame]:
        try:
            df = self.stock.history(period=period)
            return df if not df.empty else None
        except Exception:
            return None

    def get_financials(self) -> dict:
        info = self.get_info()
        rev = info.get("totalRevenue", 0) or 0
        ebitda = info.get("ebitda", 0) or 0
        market_cap = info.get("marketCap", 0) or 0
        total_debt = info.get("totalDebt", 0) or 0
        cash = info.get("totalCash", 0) or 0
        ev = market_cap + total_debt - cash

        return {
            "ticker": self.ticker,
            "name": info.get("longName", self.ticker),
            "sector": info.get("sector", "Unknown"),
            "industry": info.get("industry", "Unknown"),
            "market_cap_mm": round(market_cap / 1e6, 2),
            "ev_mm": round(ev / 1e6, 2),
            "revenue_mm": round(rev / 1e6, 2),
            "ebitda_mm": round(ebitda / 1e6, 2),
            "ebitda_margin_pct": round((ebitda / rev * 100) if rev > 0 else 0, 2),
            "gross_margin_pct": round((info.get("grossMargins", 0) or 0) * 100, 2),
            "pe_ratio": round(info.get("trailingPE", 0) or 0, 2),
            "ev_ebitda": round((ev / ebitda) if ebitda > 0 else 0, 2),
            "current_price": info.get("currentPrice", 0) or 0,
            "52w_high": info.get("fiftyTwoWeekHigh", 0) or 0,
            "52w_low": info.get("fiftyTwoWeekLow", 0) or 0,
            "beta": info.get("beta", 1.0) or 1.0,
            "description": info.get("longBusinessSummary", "")
        }

    def get_peers(self, num_peers: int = 5) -> list:
        """Get sector peers for comps analysis"""
        try:
            info = self.get_info()
            sector = info.get("sector", "")
            # Use predefined peer maps for major sectors
            peer_map = {
                "Technology": ["AAPL", "MSFT", "GOOGL", "META", "AMZN", "NVDA", "TSLA"],
                "Financial Services": ["JPM", "BAC", "GS", "MS", "WFC", "C"],
                "Healthcare": ["JNJ", "PFE", "UNH", "ABBV", "MRK", "BMY"],
                "Energy": ["XOM", "CVX", "COP", "SLB", "EOG", "PXD"],
                "Consumer Cyclical": ["AMZN", "TSLA", "HD", "NKE", "MCD", "SBUX"],
                "Industrials": ["BA", "CAT", "MMM", "GE", "HON", "UPS"],
            }
            candidates = peer_map.get(sector, ["AAPL", "MSFT", "GOOGL", "AMZN", "META"])
            # Remove the target itself
            peers = [p for p in candidates if p != self.raw_ticker.upper()][:num_peers]
            return peers
        except Exception:
            return ["AAPL", "MSFT", "GOOGL", "AMZN", "META"][:num_peers]
