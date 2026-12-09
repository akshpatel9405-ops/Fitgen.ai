
import os
from pathlib import Path

# Project paths
BASE_DIR = Path(__file__).resolve().parent

DATABASE_PATH = BASE_DIR / "fitgenai.db"

# Authentication settings
JWT_SECRET_KEY = os.getenv(
    "JWT_SECRET_KEY",
    "fitgenai-local-development-secret-change-before-deployment",
)

JWT_ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = 60
REMEMBER_ME_EXPIRE_DAYS = 30

# React frontend
FRONTEND_URLS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
