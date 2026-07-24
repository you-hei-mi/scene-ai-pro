"""Embedding 工厂单元测试"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from unittest.mock import patch, MagicMock
from app.services.embedding_factory import create_embedding_model, get_default_embedding_model


class TestEmbeddingFactory:

    def test_create_embedding_model(self):
        with patch("app.services.embedding_factory.OpenAIEmbeddings") as mock_cls:
            mock_cls.return_value = MagicMock()
            model = create_embedding_model(
                provider="openai",
                model="text-embedding-3-small",
                api_base="https://api.openai.com/v1",
                api_key="sk-test",
            )
            assert model is not None
            mock_cls.assert_called_once()

    def test_create_without_api_key(self):
        """api_key ?????? FakeEmbeddings??? OpenAIEmbeddings"""
        model = create_embedding_model(
            provider="ollama",
            model="nomic-embed-text",
            api_base="http://localhost:11434",
            api_key="",
        )
        from langchain_core.embeddings import FakeEmbeddings
        assert isinstance(model, FakeEmbeddings)
        assert model.size == 1536

    def test_get_default_uses_settings(self):
        """get_default_embedding_model ??? create_embedding_model"""
        with patch("app.services.embedding_factory.create_embedding_model") as mock_create:
            mock_create.return_value = MagicMock()
            model = get_default_embedding_model()
            mock_create.assert_called_once()
            call_kwargs = mock_create.call_args[1]
            assert "provider" in call_kwargs
            assert "model" in call_kwargs
