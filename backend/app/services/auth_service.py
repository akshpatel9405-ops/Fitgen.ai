
import hashlib
import secrets
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import HTTPException, status

from app.config import (
    ACCESS_TOKEN_EXPIRE_MINUTES,
    JWT_ALGORITHM,
    JWT_SECRET_KEY,
    FRONTEND_URL,
    PASSWORD_RESET_EXPIRE_MINUTES,
    REMEMBER_ME_EXPIRE_DAYS,
)
from app.database import (
    complete_password_reset,
    create_password_reset,
    create_user,
    get_password_reset,
    get_user_by_email,
    get_user_by_id,
)
from app.services.email_service import send_password_reset_email


def normalize_email(email: str) -> str:
    return email.strip().lower()


def hash_password(password: str) -> str:
    password_bytes = password.encode("utf-8")

    if len(password_bytes) > 72:
        raise HTTPException(
            status_code=422,
            detail="Password must not exceed 72 UTF-8 bytes.",
        )

    return bcrypt.hashpw(
        password_bytes,
        bcrypt.gensalt(),
    ).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(
            password.encode("utf-8"),
            password_hash.encode("utf-8"),
        )
    except (ValueError, TypeError):
        return False


def create_access_token(
    user_id: int,
    remember_me: bool = True,
) -> str:
    now = datetime.now(timezone.utc)

    if remember_me:
        expires = now + timedelta(days=REMEMBER_ME_EXPIRE_DAYS)
    else:
        expires = now + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    payload = {
        "sub": str(user_id),
        "iat": now,
        "exp": expires,
    }

    return jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM,
    )


def register_user(
    full_name: str,
    email: str,
    password: str,
):
    full_name = full_name.strip()
    email = normalize_email(email)

    if get_user_by_email(email):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    password_hash = hash_password(password)

    try:
        user_id = create_user(
            full_name=full_name,
            email=email,
            password_hash=password_hash,
        )
    except Exception:
        # A second request may have registered the same email.
        if get_user_by_email(email):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists.",
            )
        raise

    user = get_user_by_id(user_id)

    return user


def authenticate_user(email: str, password: str):
    email = normalize_email(email)

    user = get_user_by_email(email)

    if not user or not verify_password(
        password,
        user["password_hash"],
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email address or password.",
        )

    return user


def get_user_from_token(token: str):
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
        )

        user_id = int(payload["sub"])

    except (jwt.InvalidTokenError, KeyError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Your session has expired. Please sign in again.",
        )

    user = get_user_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found.",
        )

    return user


def public_user(user):
    return {
        "id": user["id"],
        "full_name": user["full_name"],
        "email": user["email"],
        "created_at": user["created_at"],
    }


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def request_password_reset(email: str) -> None:
    """Always returns silently so nobody can discover which emails exist."""
    user = get_user_by_email(normalize_email(email))
    if not user:
        return

    token = secrets.token_urlsafe(32)
    expires = datetime.now(timezone.utc) + timedelta(
        minutes=PASSWORD_RESET_EXPIRE_MINUTES
    )
    create_password_reset(user["id"], _hash_token(token), expires.isoformat())

    link = f"{FRONTEND_URL}/?reset={token}"
    send_password_reset_email(user["email"], user["full_name"], link)


def reset_password(token: str, new_password: str) -> None:
    invalid = HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="This reset link is invalid or has expired. Please request a new one.",
    )

    record = get_password_reset(_hash_token(token))
    if not record or record["used"]:
        raise invalid

    if datetime.fromisoformat(record["expires_at"]) < datetime.now(timezone.utc):
        raise invalid

    complete_password_reset(
        record["id"], record["user_id"], hash_password(new_password)
    )
