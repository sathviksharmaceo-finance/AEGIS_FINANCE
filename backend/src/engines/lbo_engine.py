import numpy_financial as npf
from typing import List, Dict, Tuple

class LBOEngine:
    @staticmethod
    def run_waterfall(
        ebitda_mm: float,
        entry_multiple: float = 10.0,
        leverage_multiple: float = 4.0,
        interest_rate: float = 0.08,
        exit_multiple: float = 12.0,
        ebitda_growth: float = 0.05,
        years: int = 5
    ) -> Tuple[List[Dict], float, float]:
        """
        Blackstone-standard LBO model.
        Debt waterfall with mandatory amortization + cash sweep.
        Returns: (schedule, IRR%, MOIC)
        """
        entry_price    = ebitda_mm * entry_multiple
        initial_debt   = ebitda_mm * leverage_multiple
        initial_equity = entry_price - initial_debt

        debt        = initial_debt
        curr_ebitda = ebitda_mm
        schedule    = []

        for y in range(1, years + 1):
            curr_ebitda  *= (1 + ebitda_growth)
            fcf_pre_debt  = curr_ebitda * 0.65   # FCF conversion proxy
            interest      = debt * interest_rate
            mandatory     = initial_debt * 0.01  # 1% mandatory amortization
            sweep         = max(0, fcf_pre_debt - interest - mandatory)
            paydown       = mandatory + sweep
            debt          = max(0, debt - paydown)

            schedule.append({
                "year":     y,
                "ebitda":   round(curr_ebitda, 2),
                "interest": round(interest, 2),
                "paydown":  round(paydown, 2),
                "end_debt": round(debt, 2),
                "fcf":      round(fcf_pre_debt, 2),
            })

        exit_ev     = curr_ebitda * exit_multiple
        exit_equity = exit_ev - debt

        cashflows = [-initial_equity] + [0] * (years - 1) + [exit_equity]
        irr  = npf.irr(cashflows) * 100
        moic = exit_equity / initial_equity

        return schedule, round(irr, 2), round(moic, 2)
