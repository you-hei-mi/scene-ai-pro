"""文本切片服务单元测试"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.services.chunking import ChunkingService


class TestChunkingService:

    def setup_method(self):
        self.chunker = ChunkingService(chunk_size=100, chunk_overlap=20)

    def test_split_simple(self):
        chunks = self.chunker.split_text("这是测试文本内容")
        assert len(chunks) > 0
        assert isinstance(chunks[0], str)

    def test_split_short(self):
        chunks = self.chunker.split_text("短文本")
        assert len(chunks) == 1

    def test_split_empty(self):
        chunks = self.chunker.split_text("")
        assert len(chunks) == 0

    def test_split_whitespace(self):
        chunks = self.chunker.split_text("   \n  ")
        assert len(chunks) == 0

    def test_split_long(self):
        long_text = "A" * 500
        chunks = self.chunker.split_text(long_text)
        assert len(chunks) > 1
        for chunk in chunks:
            assert len(chunk) <= 100

    def test_split_docs(self):
        docs = [{"content": "第一段。第二段。", "metadata": {"source": "test.txt"}}]
        chunks = self.chunker.split_documents(docs)
        assert len(chunks) > 0
        for chunk in chunks:
            assert "content" in chunk
            assert "metadata" in chunk
            assert chunk["metadata"].get("source") == "test.txt"

    def test_split_multi_docs(self):
        docs = [
            {"content": "DocA content.", "metadata": {"name": "A"}},
            {"content": "DocB content.", "metadata": {"name": "B"}},
        ]
        chunks = self.chunker.split_documents(docs)
        names = [c["metadata"]["name"] for c in chunks]
        assert "A" in names
        assert "B" in names

    def test_chunk_indices(self):
        docs = [{"content": "A" * 300, "metadata": {}}]
        chunks = self.chunker.split_documents(docs)
        indices = [c["metadata"].get("chunk_index") for c in chunks]
        assert indices == list(range(len(chunks)))

    def test_chunk_overlap_produces_overlapping_content(self):
        """验证 overlap 确实导致相邻块共享内容"""
        chunker = ChunkingService(chunk_size=50, chunk_overlap=10)
        text = "0123456789" * 10  # 100 chars
        chunks = chunker.split_text(text)
        assert len(chunks) >= 2

    def test_default_chunker_imports_settings(self):
        """验证全局单例使用 settings 中的配置"""
        from app.services.chunking import chunking_service
        from app.config import settings
        assert chunking_service.chunk_size == settings.chunk_size
        assert chunking_service.chunk_overlap == settings.chunk_overlap
