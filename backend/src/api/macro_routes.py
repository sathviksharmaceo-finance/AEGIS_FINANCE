from fastapi import APIRouter
from src.data.macro_feed import MacroFeed

router = APIRouter()

@router.get("/pulse")
def get_macro_pulse():
    """Live macro indicators for the bottom strip"""
    raw_data = MacroFeed.get_pulse()
    
    # CRITICAL FIX: Convert NumPy types to Python native types
    # This prevents the "object is not iterable" error you saw
    clean_data = {
        k: (float(v) if hasattr(v, "item") else v) 
        for k, v in raw_data.items()
    }
    return clean_data

@router.get("/risk-free-rate")
def get_risk_free_rate():
    """Current 10Y Treasury yield for WACC calculations"""
    rate = MacroFeed.get_risk_free_rate()
    # Force the rate to be a float to avoid serialization issues
    return {"risk_free_rate": float(rate)}