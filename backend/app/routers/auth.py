from fastapi import APIRouter, Depends, Header, HTTPException, status
from fastapi import APIRouter, Header, HTTPException, status

from app.config import (
    ACCESS_TOKEN_EXPIRE_MINUTES,
    REMEMBER_ME_EXPIRE_DAYS,
)
from app.schemas.user import LoginRequest, RegisterRequest
from app.services.auth_service import (
    authenticate_user,
    create_access_token,
    get_user_from_token,
    public_user,
    register_user,
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


def get_current_user(authorization: str | None = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Please sign in to continue.",
        )

    token = authorization.removeprefix("Bearer ").strip()

    return get_user_from_token(token)


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(data: RegisterRequest):
    user = register_user(
        full_name=data.full_name,
        email=data.email,
        password=data.password,
    )

    token = create_access_token(user["id"])

    return {
        "message": "Your FitGenAI account has been created.",
        "access_token": token,
        "token_type": "bearer",
        "user": public_user(user),
    }


@router.post("/login")
def login(data: LoginRequest):
    user = authenticate_user(
        email=data.email,
        password=data.password,
    )

    token = create_access_token(
        user["id"],
        remember_me=data.remember_me,
    )

    return {
        "message": "You have signed in successfully.",
        "access_token": token,
        "token_type": "bearer",
        "user": public_user(user),
        "expires_in": (
            REMEMBER_ME_EXPIRE_DAYS * 24 * 60 * 60
            if data.remember_me
            else ACCESS_TOKEN_EXPIRE_MINUTES * 60
        ),
    }


@router.get("/me")
def get_me(user=Header(default=None)):
    # This route is replaced below with the proper authorization dependency.
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Please sign in to continue.",
    )

from fastapi import Depends

@router.get("/me")
def get_me(user=Depends(get_current_user)):
    return {
        "user": public_user(user),
    }
