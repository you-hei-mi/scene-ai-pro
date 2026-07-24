
"""
Scene AI Python 引擎 — FastAPI 主入口
提供 MCP 多模型协调、RAG 检索、Embeddings 向量化能力
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers.v1.health import router as health_router
from app.routers.v1.chat import router as chat_router
from app.routers.v1.mcp import router as mcp_router
from app.routers.v1.rag import router as rag_router
from app.routers.v1.embeddings import router as embeddings_router

app = FastAPI(
    title="Scene AI Engine",
    description="Scene AI 私有化场景 AI 引擎",
    version="1.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(chat_router, prefix="/v1")
app.include_router(mcp_router, prefix="/v1")
app.include_router(rag_router, prefix="/v1")
app.include_router(embeddings_router, prefix="/v1")
