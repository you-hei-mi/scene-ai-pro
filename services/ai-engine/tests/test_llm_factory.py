"""LLM 工厂单元测试"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pytest
from unittest.mock import patch, MagicMock
from app.services.llm_factory import create_chat_model, get_fallback_chain


class TestLLMFactory:

    def test_create_openai_model(self):
        """验证 OpenAI 兼容客户端创建时不抛异常"""
        with patch("app.services.llm_factory.ChatOpenAI") as mock_cls:
            mock_cls.return_value = MagicMock()
            model = create_chat_model(
                provider="openai",
                model="gpt-4o-mini",
                api_base="https://api.openai.com/v1",
                api_key="sk-test",
            )
            assert model is not None
            mock_cls.assert_called_once()

    def test_create_custom_openai_compatible(self):
        """验证 custom provider 也走 OpenAI 兼容路径"""
        with patch("app.services.llm_factory.ChatOpenAI") as mock_cls:
            mock_cls.return_value = MagicMock()
            model = create_chat_model(
                provider="custom",
                model="local-model",
                api_base="http://localhost:8080/v1",
                api_key="",
            )
            mock_cls.assert_called_once()
            kwargs = mock_cls.call_args[1]
            assert kwargs["model"] == "local-model"
            assert kwargs["base_url"] == "http://localhost:8080/v1"
            assert "api_key" not in kwargs  # empty key should be omitted

    def test_create_ollama_model_when_available(self):
        """验证 ollama 类型走 ChatOllama 路径（当库可用时）"""
        with patch("app.services.llm_factory.ChatOllama", create=True) as mock_ollama:
            mock_ollama.return_value = MagicMock()
            # Force ChatOllama to not be None
            import app.services.llm_factory as lf
            old = getattr(lf, "ChatOllama", None)
            lf.ChatOllama = mock_ollama
            try:
                model = create_chat_model(
                    provider="ollama",
                    model="qwen2.5",
                    api_base="http://localhost:11434",
                )
                assert model is not None
            finally:
                lf.ChatOllama = old

    def test_get_fallback_chain(self):
        """验证降级链创建"""
        with patch("app.services.llm_factory.ChatOpenAI") as mock_cls:
            mock_cls.return_value = MagicMock()
            model = get_fallback_chain(
                provider="openai",
                model="gpt-4o",
                api_base="https://api.openai.com/v1",
                api_key="sk-test",
                temperature=0.5,
                max_tokens=512,
            )
            mock_cls.assert_called_once()
            kwargs = mock_cls.call_args[1]
            assert kwargs["temperature"] == 0.5
            assert kwargs["max_tokens"] == 512

    def test_create_model_with_temperature_top_p(self):
        """验证 temperature 和 top_p 参数传递"""
        with patch("app.services.llm_factory.ChatOpenAI") as mock_cls:
            mock_cls.return_value = MagicMock()
            create_chat_model(
                provider="openai",
                model="gpt-4o",
                api_base="https://api.openai.com/v1",
                api_key="sk-test",
                temperature=0.3,
                top_p=0.9,
                max_tokens=256,
                timeout=30,
            )
            kwargs = mock_cls.call_args[1]
            assert kwargs["temperature"] == 0.3
            assert kwargs["max_tokens"] == 256
            assert kwargs["timeout"] == 30
            assert kwargs.get("model_kwargs", {}).get("top_p") == 0.9
