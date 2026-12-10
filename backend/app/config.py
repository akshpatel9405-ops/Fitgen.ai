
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

# Where the reset link in the email points to (your React app)
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
PASSWORD_RESET_EXPIRE_MINUTES = 15

# Email (SMTP). If SMTP_HOST is empty, the reset link is printed in the
# backend terminal instead of being emailed (good for local testing).
SMTP_HOST = os.getenv("SMTP_HOST", "")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM = os.getenv("SMTP_FROM", "FitGenAI <no-reply@fitgenai.local>")
