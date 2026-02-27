import numpy as np
import pandas as pd
from typing import Dict

class RiskEngine:
    @staticmethod
    def run_monte_carlo(
        returns: pd.Series,
        simulations: int = 10000,
        confidence: float = 0.95
    ) -> Dict:
        """
        JPMorgan-standard Monte Carlo simulation.
        Gaussian VaR + Conditional VaR (Expected Shortfall)
        """
        if returns is None or len(returns) < 10:
            return {
                "var_95": 0.0, "cvar_95": 0.0,
                "vol_ann": 0.0, "simulations": 0
            }

        mu    = returns.mean()
        sigma = returns.std()

        # Simulate paths
        simulated = np.random.normal(mu, sigma, simulations)

        # VaR — max loss at confidence level
        var = np.percentile(simulated, (1 - confidence) * 100)

        # CVaR — average loss beyond VaR (Expected Shortfall)
        tail   = simulated[simulated <= var]
        cvar   = tail.mean() if len(tail) > 0 else var

        # Annualised volatility
        vol_ann = sigma * np.sqrt(252)

        return {
            "var_95":      round(abs(var) * 100, 3),
            "cvar_95":     round(abs(cvar) * 100, 3),
            "vol_ann":     round(vol_ann * 100, 2),
            "simulations": simulations,
            "mu_daily":    round(mu * 100, 4),
            "sigma_daily": round(sigma * 100, 4),
        }
