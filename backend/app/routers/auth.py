from fastapi import APIRouter, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.schemas.user import RegisterRequest, LoginRequest
from app.services.auth_service import (
    register_user,
    authenticate_user,
    create_access_token,
    get_user_from_token,
    public_user,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])
bearer_scheme = HTTPBearer()


@router.post("/register", status_code=201)
def register(payload: RegisterRequest):
    user = register_user(
        full_name=payload.full_name,
        email=str(payload.email),
        password=payload.password,
    )
    return {"user": public_user(user)}


@router.post("/login")
def login(payload: LoginRequest):
    user = authenticate_user(
        email=str(payload.email),
        password=payload.password,
    )

    access_token = create_access_token(
        user_id=user["id"],
        remember_me=payload.remember_me,
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": public_user(user),
    }


@router.get("/me")
def get_me(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
):
    user = get_user_from_token(credentials.credentials)
    return {"user": public_user(user)}