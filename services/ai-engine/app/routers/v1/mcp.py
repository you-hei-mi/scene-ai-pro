
"""
MCP 多模型协调器
提供模型注册、列表、路由能力，作为中枢管理所有已连接的 LLM 供应商
"""
from fastapi import APIRouter
from app.models.chat import ModelInfo

router = APIRouter(tags=["mcp"])

# 内存中的模型注册表 — 由 BFF 在首次调用时注册
_model_registry: dict[str, ModelInfo] = {}


@router.post("/mcp/models")
async def register_models(models: list[ModelInfo]):
    """
    注册模型列表（BFF 将 DB 中的供应商信息推送至引擎）
    每次注册会全量替换内存中的模型表
    """
    global _model_registry
    _model_registry = {m.id: m for m in models}
    return {"registered": len(_model_registry)}


@router.get("/mcp/models")
async def list_models():
    """获取当前已注册的所有模型"""
    return {"models": list(_model_registry.values())}


@router.get("/mcp/models/{model_id}")
async def get_model(model_id: str):
    """获取指定模型信息"""
    if model_id not in _model_registry:
        return {"error": f"Model {model_id} not found"}, 404
    return _model_registry[model_id]
