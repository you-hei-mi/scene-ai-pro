"""
文本切片服务 — 支持固定长度切片和简单语义切片策略
"""
from typing import List
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.config import settings


class ChunkingService:
    """文本切片器 — 将长文档切分为适合嵌入检索的小块"""

    def __init__(
        self,
        chunk_size: int | None = None,
        chunk_overlap: int | None = None,
        separators: List[str] | None = None,
    ):
        self.chunk_size = chunk_size or settings.chunk_size
        self.chunk_overlap = chunk_overlap or settings.chunk_overlap
        self.separators = separators or ["\n\n", "\n", "。", ".", " ", ""]

        self._splitter = RecursiveCharacterTextSplitter(
            chunk_size=self.chunk_size,
            chunk_overlap=self.chunk_overlap,
            separators=self.separators,
            keep_separator=True,
        )

    def split_text(self, text: str) -> List[str]:
        """将文本切片为块列表"""
        if not text.strip():
            return []
        return self._splitter.split_text(text)

    def split_documents(
        self, documents: List[dict]
    ) -> List[dict]:
        """
        将文档列表切片，返回带元数据的块列表
        每个文档应包含 "content" 和可选的 "metadata" 字段
        """
        chunks = []
        for doc in documents:
            content = doc.get("content", "")
            metadata = doc.get("metadata", {})
            texts = self.split_text(content)
            for i, chunk_text in enumerate(texts):
                chunks.append({
                    "content": chunk_text,
                    "metadata": {
                        **metadata,
                        "chunk_index": i,
                        "chunk_count": len(texts),
                    },
                })
        return chunks


# 全局单例
chunking_service = ChunkingService()
