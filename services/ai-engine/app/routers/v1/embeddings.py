"""Embeddings 向量嵌入端点"""
import time
from fastapi import APIRouter
from pydantic import BaseModel
from app.services.embedding_factory import create_embedding_model

router = APIRouter(tags=["embeddings"])


class EmbeddingRequest(BaseModel):
    input: str | list[str]
    model: str = "text-embedding-3-small"
    api_base: str = ""
    api_key: str = ""
    provider: str = "openai"


class EmbeddingResponse(BaseModel):
    object: str = "list"
    data: list[dict]
    model: str
    usage: dict
    error: str = ""


@router.post("/embeddings")
async def create_embeddings(request: EmbeddingRequest):
    inputs = request.input if isinstance(request.input, list) else [request.input]

    # 使用真实嵌入模型
    try:
        model = create_embedding_model(
            provider=request.provider,
            model=request.model,
            api_base=request.api_base or "https://api.openai.com/v1",
            api_key=request.api_key or "",
        )
        embeddings = model.embed_documents(inputs)
        total_tokens = sum(len(text) // 4 for text in inputs)  # 粗略 token 估算

        return EmbeddingResponse(
            data=[
                {
                    "object": "embedding",
                    "index": i,
                    "embedding": emb,
                }
                for i, emb in enumerate(embeddings)
            ],
            model=request.model,
            usage={"prompt_tokens": total_tokens, "total_tokens": total_tokens},
        )
    except Exception as e:
        # 降级：返回错误信息 + 空嵌入
        return EmbeddingResponse(
            data=[],
            model=request.model,
            usage={"prompt_tokens": 0, "total_tokens": 0},
            error=f"嵌入模型调用失败: {str(e)}",
        )
