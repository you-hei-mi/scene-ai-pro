"""
RAG 检索增强生成端点
支持文档摄入（解析→切片→嵌入→存储）和语义检索（查询→生成答案）
"""
from typing import Optional
from fastapi import APIRouter
from pydantic import BaseModel
from app.services.rag_service import rag_service

router = APIRouter(tags=["rag"])


class RAGRequest(BaseModel):
    """RAG 查询请求"""
    query: str
    knowledge_base_id: str = ""
    top_k: int = 5
    # LLM 配置（由 BFF 注入）
    llm_provider: str = ""
    llm_model: str = ""
    llm_api_base: str = ""
    llm_api_key: str = ""


class DocumentIngestRequest(BaseModel):
    """文档摄入请求"""
    file_path: str = ""          # 本地文件路径（测试用）
    file_name: str = "document.txt"
    kb_id: str = "default"
    content: str = ""            # 直接文本内容（优先于 file_path）


class RAGResponse(BaseModel):
    """RAG 查询响应"""
    query: str
    answer: str
    sources: list[dict]
    error: str = ""


class IngestResponse(BaseModel):
    """文档摄入响应"""
    chunk_count: int
    file_name: str
    kb_id: str


@router.post("/rag")
async def rag_query(request: RAGRequest):
    """
    RAG 查询 — 检索知识库并生成答案
    由 BFF 层代理转发，注入 LLM 供应商配置
    """
    try:
        result = rag_service.query(
            query_text=request.query,
            kb_id=request.knowledge_base_id or "default",
            top_k=request.top_k,
            llm_provider=request.llm_provider,
            llm_model=request.llm_model,
            llm_api_base=request.llm_api_base,
            llm_api_key=request.llm_api_key,
        )
        return RAGResponse(
            query=request.query,
            answer=result["answer"],
            sources=result["sources"],
        )
    except Exception as e:
        return RAGResponse(
            query=request.query,
            answer=f"RAG 查询失败: {str(e)}",
            sources=[],
            error=str(e),
        )


@router.post("/rag/ingest")
async def rag_ingest(request: DocumentIngestRequest):
    """
    文档摄入 — 解析、切片、嵌入并写入向量库
    接收文件路径或直接文本内容
    """
    try:
        if request.content.strip():
            # 直接内容模式
            result = rag_service.ingest_document(
                file_source=request.content.encode("utf-8"),
                file_name=request.file_name,
                kb_id=request.kb_id,
            )
        elif request.file_path:
            # 文件路径模式
            result = rag_service.ingest_document(
                file_source=request.file_path,
                file_name=request.file_name,
                kb_id=request.kb_id,
            )
        else:
            return {"error": "请提供 file_path 或 content"}, 400

        return IngestResponse(
            chunk_count=result["chunk_count"],
            file_name=result["file_name"],
            kb_id=result["kb_id"],
        )
    except Exception as e:
        return {"error": f"文档摄入失败: {str(e)}"}, 500


@router.delete("/rag/kb/{kb_id}")
async def rag_delete_kb(kb_id: str):
    """删除知识库全部向量数据"""
    try:
        deleted = rag_service.delete_knowledge_base(kb_id)
        return {"deleted": deleted, "kb_id": kb_id}
    except Exception as e:
        return {"error": str(e)}, 500


@router.get("/rag/kb/{kb_id}/count")
async def rag_kb_count(kb_id: str):
    """获取知识库文档块数量"""
    try:
        count = rag_service.get_collection_count(kb_id)
        return {"count": count, "kb_id": kb_id}
    except Exception as e:
        return {"error": str(e)}, 500
