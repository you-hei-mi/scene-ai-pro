"""
RAG 检索增强生成服务 — 编排文档解析、切片、嵌入、存储、检索和 LLM 生成完整管道
"""
from typing import List, Optional

from app.services.document_parser import document_parser, DocumentParser
from app.services.chunking import chunking_service, ChunkingService
from app.services.vector_store import VectorStore
from app.services.embedding_factory import create_embedding_model
from app.services.llm_factory import create_chat_model
from app.config import settings


class RagService:
    """RAG 管道编排器 — 管理知识库文档的完整生命周期"""

    def __init__(
        self,
        parser: Optional[DocumentParser] = None,
        chunker: Optional[ChunkingService] = None,
    ):
        self.parser = parser or document_parser
        self.chunker = chunker or chunking_service
        self.persist_dir = settings.chroma_persist_dir

    def _get_vector_store(self, kb_id: str) -> VectorStore:
        """
        获取或创建指定知识库的向量存储实例
        每个知识库使用独立的 ChromaDB collection: scene_ai_kb_{kb_id}
        """
        collection_name = f"scene_ai_kb_{kb_id}"
        return VectorStore(collection_name=collection_name)

    def ingest_document(
        self,
        file_source: str | bytes,
        file_name: str,
        kb_id: str,
    ) -> dict:
        """
        摄入单个文档：解析 → 切片 → 嵌入 → 存储

        Args:
            file_source: 文件路径或字节流
            file_name: 文件名（用于类型推断和元数据）
            kb_id: 目标知识库 ID

        Returns:
            {"chunk_count": int, "file_name": str, "kb_id": str}
        """
        # 1. 解析文档为纯文本
        parsed = self.parser.parse(file_source, file_name)

        # 2. 切片
        chunks = self.chunker.split_documents([
            {
                "content": parsed.content,
                "metadata": {
                    **parsed.metadata,
                    "kb_id": kb_id,
                },
            }
        ])

        if not chunks:
            return {"chunk_count": 0, "file_name": file_name, "kb_id": kb_id}

        # 3. 写入向量库
        texts = [c["content"] for c in chunks]
        metadatas = [c["metadata"] for c in chunks]
        store = self._get_vector_store(kb_id)
        store.add_texts(texts=texts, metadatas=metadatas)

        return {
            "chunk_count": len(chunks),
            "file_name": file_name,
            "kb_id": kb_id,
        }

    def query(
        self,
        query_text: str,
        kb_id: str,
        top_k: int = 5,
        llm_provider: str = "",
        llm_model: str = "",
        llm_api_base: str = "",
        llm_api_key: str = "",
    ) -> dict:
        """
        RAG 查询：检索相关文档片段 + LLM 生成答案

        Args:
            query_text: 用户查询文本
            kb_id: 知识库 ID
            top_k: 检索返回的片段数
            llm_provider/model/api_base/api_key: LLM 配置（可选，不传则仅返回检索结果）

        Returns:
            {"answer": str, "sources": [...]}
        """
        # 1. 语义检索
        store = self._get_vector_store(kb_id)
        results = store.similarity_search(query_text, k=top_k)

        if not results:
            return {
                "answer": "未在知识库中找到相关内容。",
                "sources": [],
            }

        # 2. 无 LLM 配置时直接返回检索结果
        if not llm_provider or not llm_model:
            return {
                "answer": self._fallback_answer(query_text, results),
                "sources": self._format_sources(results),
            }

        # 3. 构建上下文提示词并调用 LLM
        context = self._build_context(results)
        prompt = self._build_rag_prompt(query_text, context)

        try:
            chat_model = create_chat_model(
                provider=llm_provider,
                model=llm_model,
                api_base=llm_api_base,
                api_key=llm_api_key,
                temperature=0.3,
                max_tokens=1024,
            )
            messages = [{"role": "user", "content": prompt}]
            response = chat_model.invoke(messages)
            answer = response.content if hasattr(response, "content") else str(response)
        except Exception as e:
            answer = f"[LLM 调用失败: {e}]\n\n{self._fallback_answer(query_text, results)}"

        return {
            "answer": answer,
            "sources": self._format_sources(results),
        }

    def delete_knowledge_base(self, kb_id: str) -> int:
        """删除知识库全部文档，返回删除数量"""
        store = self._get_vector_store(kb_id)
        return store.delete_by_metadata({"kb_id": kb_id})

    def get_collection_count(self, kb_id: str) -> int:
        """获取知识库中的文档块数量"""
        store = self._get_vector_store(kb_id)
        return store.collection_count()

    # ---- 内部辅助方法 ----

    @staticmethod
    def _build_context(results: List[dict]) -> str:
        """将检索结果拼接为上下文文本"""
        parts = []
        for i, r in enumerate(results):
            source = r.get("metadata", {}).get("file_name", "未知来源")
            parts.append(f"[来源 {i + 1}: {source}]\n{r.get('content', '')}")
        return "\n\n---\n\n".join(parts)

    @staticmethod
    def _build_rag_prompt(query: str, context: str) -> str:
        """构建 RAG 提示词模板"""
        return (
            "你是一个基于知识库的问答助手。请根据以下参考资料回答用户问题。"
            "如果参考资料不足以回答问题，请如实说明。\n\n"
            f"## 参考资料\n{context}\n\n"
            f"## 用户问题\n{query}\n\n"
            "## 回答要求\n"
            "1. 基于参考资料回答，引用具体来源\n"
            "2. 如果资料不足，明确说明哪些内容未能覆盖\n"
            "3. 使用中文回答"
        )

    @staticmethod
    def _fallback_answer(query: str, results: List[dict]) -> str:
        """LLM 不可用时的降级回答：直接拼接检索片段"""
        if not results:
            return "未找到相关内容。"
        parts = [f"根据查询「{query}」找到以下相关内容：\n"]
        for i, r in enumerate(results):
            parts.append(f"--- 片段 {i + 1} (相关度: {r.get('score', 'N/A')}) ---")
            parts.append(r.get("content", ""))
        return "\n".join(parts)

    @staticmethod
    def _format_sources(results: List[dict]) -> List[dict]:
        """格式化检索结果为统一的来源结构"""
        return [
            {
                "file_name": r.get("metadata", {}).get("file_name", "未知"),
                "snippet": (r.get("content", "")[:300] + "...")
                if len(r.get("content", "")) > 300
                else r.get("content", ""),
                "score": r.get("score", 0),
            }
            for r in results
        ]


# 全局单例
rag_service = RagService()
