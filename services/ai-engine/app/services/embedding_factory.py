"""
Embedding 模型工厂 — 根据供应商类型动态创建嵌入模型客户端
支持 OpenAI 兼容 Embedding API 和本地嵌入模型
"""
from typing import Optional
from langchain_openai import OpenAIEmbeddings
from langchain_core.embeddings import FakeEmbeddings
from app.config import settings


def create_embedding_model(
    provider: str = "openai",
    model: str = "text-embedding-3-small",
    api_base: str = "",
    api_key: str = "",
    timeout: int = 30,
) -> OpenAIEmbeddings:
    """
    根据供应商类型创建嵌入模型实例
    当前统一使用 OpenAI 兼容客户端（Ollama/local 也兼容此接口）
    """
    kwargs: dict = {
        "model": model,
        "timeout": timeout,
    }

    if api_base:
        kwargs["base_url"] = api_base

    if api_key:
        kwargs["api_key"] = api_key
    else:
        # 离线/无 API Key 时使用 FakeEmbeddings 做测试
        return FakeEmbeddings(size=1536)

    return OpenAIEmbeddings(**kwargs)


def get_default_embedding_model() -> OpenAIEmbeddings:
    """
    使用配置中的默认嵌入模型创建客户端
    Falls back to text-embedding-3-small with standard OpenAI endpoint
    """
    from app.config import settings as engine_settings

    # 默认使用 OpenAI 兼容端点
    return create_embedding_model(
        provider=engine_settings.embedding_provider,
        model=engine_settings.embedding_model,
        api_base=engine_settings.embedding_api_base,
        api_key=engine_settings.embedding_api_key,
        timeout=engine_settings.default_timeout,
    )
