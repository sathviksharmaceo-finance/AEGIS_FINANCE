from fastapi import APIRouter, HTTPException
from src.models.requests import LoginReq
from src.models.schemas import TokenResponse
from src.auth.security import create_access_token

router = APIRouter()

@router.post("/login", response_model=TokenResponse)
def login(req: LoginReq):
    # In production: query PostgreSQL users table
    if req.username == "analyst" and req.password == "aegis2025":
        token = create_access_token({"sub": req.username})
        return TokenResponse(access_token=token)
    raise HTTPException(status_code=401, detail="Invalid credentials")
