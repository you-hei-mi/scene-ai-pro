"""全局配置模块 — 通过环境变量读取运行时配置"""
from typing import Optional, List
from dataclasses import dataclass
from pydantic_settings import BaseSettings


@dataclass
class LLMConfig:
    """单个大语言模型供应商配置"""
    name: str
    provider: str   # openai / ollama / local / azure / custom
    model: str      # gpt-4o / qwen2.5 / etc.
    api_base: str   # API 端点 URL
    api_key: Optional[str] = None
    priority: int = 10  # 越小越优先


class EngineSettings(BaseSettings):
    """AI 引擎统一配置"""

    # ---- 服务配置 ----
    engine_host: str = "0.0.0.0"
    engine_port: int = 8000
    log_level: str = "info"

    # ---- 超时与并发 ----
    default_timeout: int = 60
    max_concurrent_requests: int = 10

    # ---- 降级策略 ----
    fallback_enabled: bool = True
    fallback_model_index: int = 1
    fallback_max_retries: int = 2

    # ---- RAG 切片参数 ----
    chunk_size: int = 500
    chunk_overlap: int = 50

    # ---- ChromaDB 向量库 ----
    chroma_persist_dir: str = "./data/chroma"

    # ---- LLM 供应商列表（环境变量 SCENE_AI_LLM_PROVIDERS） ----
    # 格式: name1|provider1|model1|api_base1|api_key1|priority1,name2|...
    llm_providers_raw: str = ""

    # ---- 嵌入模型配置 ----
    embedding_provider: str = "openai"
    embedding_model: str = "text-embedding-3-small"
    embedding_api_base: str = "https://api.openai.com/v1"
    embedding_api_key: str = ""

    class Config:
        env_prefix = "SCENE_AI_"
        env_file = ".env"
        env_file_encoding = "utf-8"

    @property
    def llm_providers(self) -> List[LLMConfig]:
        """解析 SCENE_AI_LLM_PROVIDERS 为 LLMConfig 列表"""
        raw = self.llm_providers_raw
        if not raw:
            return []
        providers = []
        for item in raw.split(","):
            parts = item.strip().split("|")
            if len(parts) >= 4:
                providers.append(LLMConfig(
                    name=parts[0].strip(),
                    provider=parts[1].strip(),
                    model=parts[2].strip(),
                    api_base=parts[3].strip(),
                    api_key=parts[4].strip() if len(parts) > 4 and parts[4].strip() else None,
                    priority=int(parts[5]) if len(parts) > 5 and parts[5].strip().isdigit() else 10,
                ))
        return sorted(providers, key=lambda p: p.priority)


settings = EngineSettings()
