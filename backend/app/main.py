"""
Multi-Agent University AI Platform — FastAPI Application
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import engine
from app.db.base import Base
from app.db.seed import run_seed


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables on startup
    async with engine.begin() as conn:
        import app.db.models.user  # noqa: F401
        import app.db.models.academic  # noqa: F401
        await conn.run_sync(Base.metadata.create_all)
    
    # Auto-seed demo student, admin, and curriculum data
    try:
        await run_seed()
    except Exception as e:
        print(f"Seed warning: {e}")

    yield
    # Cleanup on shutdown
    await engine.dispose()


app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="Multi-Agent AI Platform for personalized university academic planning",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount all API v1 routes
from app.api.v1 import api_router  # noqa: E402

app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/health", tags=["health"])
async def health_check():
    return {"status": "ok", "service": settings.PROJECT_NAME, "version": "1.0.0"}
