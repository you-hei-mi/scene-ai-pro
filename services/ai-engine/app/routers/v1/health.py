
"""健康检查端点"""
from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check():
    """引擎健康检查 — docker compose healthcheck 依赖此端点"""
    return {
        "status": "healthy",
        "version": "1.1.0",
        "service": "scene-ai-engine",
    }
