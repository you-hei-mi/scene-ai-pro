"""
ChromaDB 向量存储层 — 文档嵌入写入和语义检索
"""
from typing import List, Optional
import os

from langchain_chroma import Chroma
from app.config import settings
from app.services.embedding_factory import get_default_embedding_model


class VectorStore:
    """ChromaDB 向量存储管理器"""

    def __init__(self, collection_name: str = "scene_ai_knowledge"):
        self.collection_name = collection_name
        self.persist_dir = settings.chroma_persist_dir
        os.makedirs(self.persist_dir, exist_ok=True)

        self._embedding_model = get_default_embedding_model()
        self._store = Chroma(
            collection_name=collection_name,
            embedding_function=self._embedding_model,
            persist_directory=self.persist_dir,
        )

    def add_texts(
        self,
        texts: List[str],
        metadatas: Optional[List[dict]] = None,
        ids: Optional[List[str]] = None,
    ) -> List[str]:
        """将文本列表写入向量库，返回分配的 ID 列表"""
        if not texts:
            return []
        return self._store.add_texts(
            texts=texts,
            metadatas=metadatas,
            ids=ids,
        )

    def similarity_search(
        self,
        query: str,
        k: int = 5,
    ) -> List[dict]:
        """
        语义相似度检索
        返回: [{content, metadata, score}, ...]
        """
        docs_with_scores = self._store.similarity_search_with_score(
            query=query,
            k=k,
        )
        results = []
        for doc, score in docs_with_scores:
            results.append({
                "content": doc.page_content,
                "metadata": doc.metadata,
                "score": round(float(score), 4),
            })
        return results

    def delete_by_metadata(self, filter_dict: dict) -> int:
        """根据元数据过滤删除文档"""
        ids_to_delete = self._store.get(where=filter_dict).get("ids", [])
        if ids_to_delete:
            self._store.delete(ids=ids_to_delete)
        return len(ids_to_delete)

    def collection_count(self) -> int:
        """返回当前集合中的文档数量"""
        return self._store._collection.count()
