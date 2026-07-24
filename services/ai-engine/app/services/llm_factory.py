
"""
LLM 工厂 — 根据供应商类型动态创建 LangChain ChatModel 客户端
支持 openai / ollama / azure / custom 四种供应商类型
"""
from typing import Optional
from langchain_openai import ChatOpenAI
try:
    from langchain_ollama import ChatOllama
except ImportError:
    try:
        from langchain_community.chat_models import ChatOllama
    except ImportError:
        ChatOllama = None  # Ollama not available
from app.config import settings


def create_chat_model(
    provider: str,
    model: str,
    api_base: str,
    api_key: str = "",
    temperature: float = 0.7,
    max_tokens: Optional[int] = None,
    top_p: Optional[float] = None,
    timeout: int = 60,
) -> ChatOpenAI | ChatOllama:
    """
    根据供应商类型创建 LangChain ChatModel 实例
    openai/azure/custom 使用 OpenAI 兼容客户端
    ollama 使用 ChatOllama 客户端
    """
    if provider == "ollama":
        return ChatOllama(
            model=model,
            base_url=api_base,
            temperature=temperature,
            num_predict=max_tokens,
            timeout=timeout,
        )

    # openai / azure / custom 均兼容 OpenAI API 格式
    kwargs: dict = {
        "model": model,
        "base_url": api_base,
        "temperature": temperature,
        "timeout": timeout,
    }

    if api_key:
        kwargs["api_key"] = api_key

    if max_tokens:
        kwargs["max_tokens"] = max_tokens

    if top_p is not None:
        kwargs["model_kwargs"] = {"top_p": top_p}

    return ChatOpenAI(**kwargs)


def get_fallback_chain(
    provider: str,
    model: str,
    api_base: str,
    api_key: str = "",
    temperature: float = 0.7,
    max_tokens: Optional[int] = None,
) -> ChatOpenAI:
    """
    创建带降级策略的模型链
    当前使用同一模型重试；后续版本可扩展为多模型降级链
    """
    return ChatOpenAI(
        model=model,
        base_url=api_base,
        api_key=api_key,
        temperature=temperature,
        max_tokens=max_tokens,
        max_retries=settings.fallback_max_retries,
        timeout=settings.default_timeout,
    )
