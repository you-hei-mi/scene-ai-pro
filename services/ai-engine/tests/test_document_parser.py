"""文档解析器单元测试"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pytest
from app.services.document_parser import DocumentParser, ParsedDocument


class TestDocumentParser:

    def setup_method(self):
        self.parser = DocumentParser()

    def test_parse_txt_bytes(self):
        content = b"Hello World\nThis is a test."
        result = self.parser.parse(content, file_name="test.txt")
        assert isinstance(result, ParsedDocument)
        assert "Hello World" in result.content
        assert result.metadata["file_name"] == "test.txt"
        assert result.metadata["file_type"] == "text"

    def test_parse_chinese(self):
        content = "一段中文测试文本，验证编码".encode("utf-8")
        result = self.parser.parse(content, file_name="chinese.txt")
        assert "中文" in result.content
        assert result.metadata["char_count"] > 0

    def test_parse_markdown(self):
        content = b"# Title\n\nSome **bold** text."
        result = self.parser.parse(content, file_name="test.md")
        assert "# Title" in result.content
        assert result.metadata["file_type"] == "markdown"

    def test_auto_detect_markdown_ext(self):
        result = self.parser.parse(b"# Test", file_name="doc.markdown")
        assert result.metadata["file_type"] == "markdown"

    def test_unsupported_ext_raises(self):
        with pytest.raises(ValueError, match="不支持"):
            self.parser.parse(b"dummy", file_name="test.xyz")

    def test_hint_overrides_ext(self):
        result = self.parser.parse(b"hello", file_name="code.py", file_type_hint="text")
        assert result.metadata["file_type"] == "text"

    def test_to_dict(self):
        doc = ParsedDocument("hello", {"key": "val"})
        d = doc.to_dict()
        assert d["content"] == "hello"
        assert d["metadata"]["key"] == "val"

    def test_empty_doc(self):
        result = self.parser.parse(b"", file_name="empty.txt")
        assert result.content.strip() == ""
        assert result.metadata["char_count"] == 0

    def test_line_count(self):
        result = self.parser.parse(b"line1\nline2\nline3", file_name="test.txt")
        assert result.metadata["line_count"] == 3

    def test_json_parsed_as_text(self):
        result = self.parser.parse(b'{"key": "val"}', file_name="data.json")
        assert result.metadata["file_type"] == "text"
        assert "key" in result.content
