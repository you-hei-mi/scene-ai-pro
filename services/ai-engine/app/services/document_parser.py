"""
文档解析服务 — 将 PDF/Word/Markdown/TXT 文档解析为统一文本内容
支持本地文件路径和上传文件字节流两种输入方式
"""
import io
from typing import Optional
from pathlib import Path

from pypdf import PdfReader
from docx import Document as DocxDocument


class ParsedDocument:
    """解析后的文档结构，含内容与元数据"""

    def __init__(self, content: str, metadata: Optional[dict] = None):
        self.content = content
        self.metadata = metadata or {}

    def to_dict(self) -> dict:
        return {"content": self.content, "metadata": self.metadata}


class DocumentParser:
    """文档解析器 — 根据文件类型自动选择解析策略"""

    # 支持的文件扩展名映射
    SUPPORTED_EXTENSIONS = {
        ".pdf": "pdf",
        ".docx": "docx",
        ".md": "markdown",
        ".markdown": "markdown",
        ".txt": "text",
        ".json": "text",
        ".csv": "text",
        ".xml": "text",
        ".html": "text",
    }

    def parse(
        self,
        file_source: str | bytes,
        file_name: str = "unknown",
        file_type_hint: Optional[str] = None,
    ) -> ParsedDocument:
        """
        解析文档入口 — 自动检测文件类型并调用对应解析器
        Args:
            file_source: 文件路径 (str) 或文件字节流 (bytes)
            file_name: 文件名（用于推断类型和记录元数据）
            file_type_hint: 文件类型提示，跳过自动检测
        Returns:
            ParsedDocument 包含文本内容和元数据
        Raises:
            ValueError: 不支持的文件类型
        """
        ext = Path(file_name).suffix.lower()

        if file_type_hint:
            doc_type = file_type_hint
        elif ext in self.SUPPORTED_EXTENSIONS:
            doc_type = self.SUPPORTED_EXTENSIONS[ext]
        else:
            raise ValueError(f"不支持的文件类型: {ext}")

        parser_method = getattr(self, f"_parse_{doc_type}", None)
        if parser_method is None:
            raise ValueError(f"解析器未实现: {doc_type}")

        content = parser_method(file_source)
        return ParsedDocument(
            content=content,
            metadata={
                "file_name": file_name,
                "file_type": doc_type,
                "char_count": len(content),
                "line_count": content.count("\n") + 1,
            },
        )

    def _parse_pdf(self, file_source: str | bytes) -> str:
        """解析 PDF 文件，提取全部页文本"""
        if isinstance(file_source, bytes):
            reader = PdfReader(io.BytesIO(file_source))
        else:
            reader = PdfReader(file_source)

        pages = []
        for page in reader.pages:
            text = page.extract_text()
            if text:
                pages.append(text.strip())
        return "\n\n".join(pages)

    def _parse_docx(self, file_source: str | bytes) -> str:
        """解析 Word 文档，提取段落文本"""
        if isinstance(file_source, bytes):
            doc = DocxDocument(io.BytesIO(file_source))
        else:
            doc = DocxDocument(file_source)

        paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
        return "\n".join(paragraphs)

    def _parse_markdown(self, file_source: str | bytes) -> str:
        """解析 Markdown 文件，保留原始文本"""
        content = self._read_text(file_source)
        return content.strip()

    def _parse_text(self, file_source: str | bytes) -> str:
        """解析纯文本文件"""
        return self._read_text(file_source)

    @staticmethod
    def _read_text(file_source: str | bytes) -> str:
        """读取文本内容 — 支持文件路径或字节流"""
        if isinstance(file_source, bytes):
            return file_source.decode("utf-8", errors="replace")
        with open(file_source, "r", encoding="utf-8", errors="replace") as f:
            return f.read()


# 全局单例
document_parser = DocumentParser()
