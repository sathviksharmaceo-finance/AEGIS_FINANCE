from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import uvicorn

from src.api import (
    auth_routes, core_routes, ib_routes,
    pe_routes, research_routes, wealth_routes,
    quant_routes, agent_routes, macro_routes
)

app = FastAPI(
    title="AEGIS — Advisory Engine for Global Institutional Strategy",
    version="1.0.0",
    description="Institutional-grade AI financial terminal"
)

# Rate Limiter
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routers
app.include_router(auth_routes.router,     prefix="/auth",             tags=["Auth"])
app.include_router(macro_routes.router,    prefix="/api/macro",        tags=["Macro"])
app.include_router(core_routes.router,     prefix="/api/core",         tags=["Core Analysis"])
app.include_router(ib_routes.router,       prefix="/api/ib",           tags=["Investment Banking"])
app.include_router(pe_routes.router,       prefix="/api/pe",           tags=["Private Equity"])
app.include_router(research_routes.router, prefix="/api/research",     tags=["Equity Research"])
app.include_router(wealth_routes.router,   prefix="/api/wealth",       tags=["Wealth Management"])
app.include_router(quant_routes.router,    prefix="/api/quant",        tags=["Quant & Risk"])
app.include_router(agent_routes.router,    prefix="/api/agents",       tags=["Multi-Agent"])

@app.get("/")
def health_check():
    return {
        "status": "operational",
        "system": "AEGIS — Advisory Engine for Global Institutional Strategy",
        "version": "1.0.0",
        "desks": ["core", "ib", "pe", "research", "wealth", "quant", "agents"]
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
