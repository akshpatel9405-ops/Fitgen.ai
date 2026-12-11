
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import FRONTEND_URLS
from app.database import init_db
from app.routers.auth import router as auth_router
from app.routers.profile_router import router as profile_router
from app.routers.occupancy import router as occupancy_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="FitGenAI API",
    description="Authentication API for FitGenAI",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_URLS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(occupancy_router)


@app.get("/")
def root():
    return {
        "message": "FitGenAI API is running.",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {"status": "ok"}
