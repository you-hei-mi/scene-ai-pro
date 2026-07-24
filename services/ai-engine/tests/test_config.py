"""配置模块单元测试"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pytest
from app.config import EngineSettings, LLMConfig, settings


class TestEngineSettings:

    def test_default_values(self):
        s = EngineSettings()
        assert s.engine_host == "0.0.0.0"
        assert s.engine_port == 8000
        assert s.chunk_size == 500
        assert s.chunk_overlap == 50
        assert s.chroma_persist_dir == "./data/chroma"
        assert s.fallback_enabled is True
        assert s.fallback_model_index == 1
        assert s.fallback_max_retries == 2

    def test_llm_providers_empty(self):
        s = EngineSettings(llm_providers_raw="")
        assert s.llm_providers == []

    def test_llm_providers_parsed(self):
        raw = "gpt4|openai|gpt-4o|https://api.openai.com/v1|sk-key|5,qwen|ollama|qwen2.5|http://localhost:11434||10"
        s = EngineSettings(llm_providers_raw=raw)
        providers = s.llm_providers
        assert len(providers) == 2
        # sorted by priority
        assert providers[0].name == "gpt4"
        assert providers[0].priority == 5
        assert providers[0].api_key == "sk-key"
        assert providers[1].name == "qwen"
        assert providers[1].api_key is None

    def test_llm_providers_skips_invalid(self):
        raw = "gpt4|openai|gpt-4o|https://api.openai.com/v1,incomplete"
        s = EngineSettings(llm_providers_raw=raw)
        providers = s.llm_providers
        assert len(providers) == 1

    def test_env_prefix(self):
        """验证环境变量前缀配置正确"""
        assert EngineSettings.model_config.get("env_prefix") == "SCENE_AI_"

    def test_global_settings_instance(self):
        """验证全局 settings 实例存在且可访问"""
        assert isinstance(settings, EngineSettings)
        assert settings.chunk_size > 0


class TestLLMConfig:

    def test_create_config(self):
        cfg = LLMConfig(name="test", provider="openai", model="gpt-4o", api_base="https://api.openai.com/v1")
        assert cfg.name == "test"
        assert cfg.priority == 10  # default
        assert cfg.api_key is None

    def test_create_config_with_key(self):
        cfg = LLMConfig(name="test", provider="openai", model="gpt-4o", api_base="https://api.openai.com/v1", api_key="sk-xxx", priority=1)
        assert cfg.api_key == "sk-xxx"
        assert cfg.priority == 1
