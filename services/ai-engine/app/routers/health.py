"""Health-check endpoint for liveness / readiness probes."""

from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check():
    return {
        "status": "ok",
        "service": "scene-ai-engine",
        "version": "0.1.0",
    }
