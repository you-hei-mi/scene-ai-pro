
"""聊天对话数据模型"""
from typing import Any, Optional
from pydantic import BaseModel


class Message(BaseModel):
    """对话消息"""
    role: str  # system / user / assistant
    content: str


class ChatRequest(BaseModel):
    """BFF 转发的聊天请求 — 含供应商运行时配置"""
    messages: list[Message]
    model: str = "gpt-4o-mini"
    stream: bool = False
    temperature: Optional[float] = 0.7
    max_tokens: Optional[int] = None
    top_p: Optional[float] = None

    # 运行时供应商配置（由 BFF 从数据库解密后注入）
    apiBase: Optional[str] = None
    apiKey: Optional[str] = None
    apiProvider: Optional[str] = "openai"


class ChatChoice(BaseModel):
    """单条对话选择"""
    index: int
    message: Message
    finish_reason: str = "stop"


class ChatResponse(BaseModel):
    """非流式对话响应"""
    id: str
    object: str = "chat.completion"
    created: int
    model: str
    choices: list[ChatChoice]
    usage: Optional[dict[str, int]] = None


class ModelInfo(BaseModel):
    """MCP 注册的模型信息"""
    id: str
    name: str
    provider: str
    apiBase: str
    enabled: bool
    isDefault: bool
