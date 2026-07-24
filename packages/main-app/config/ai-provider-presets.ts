/**
 * AI 供应商预设配置
 * 参照 cc-switch universalProviderPresets.ts 设计，提供常见 LLM 供应商的开箱即用配置
 */
export interface ProviderPreset {
  id: string
  name: string
  provider: string
  model: string
  apiBase: string
  params: string
  description: string
  icon: string
}

export const providerPresets: ProviderPreset[] = [
  {
    id: "openai-gpt4o",
    name: "OpenAI GPT-4o",
    provider: "openai",
    model: "gpt-4o",
    apiBase: "https://api.openai.com/v1",
    params: '{"temperature": 0.7, "maxTokens": 4096}',
    description: "OpenAI 旗舰多模态模型",
    icon: "i-lucide-sparkles",
  },
  {
    id: "openai-gpt4o-mini",
    name: "OpenAI GPT-4o Mini",
    provider: "openai",
    model: "gpt-4o-mini",
    apiBase: "https://api.openai.com/v1",
    params: '{"temperature": 0.7, "maxTokens": 4096}',
    description: "OpenAI 小型高效模型",
    icon: "i-lucide-sparkles",
  },
  {
    id: "ollama-qwen",
    name: "Ollama Qwen 2.5",
    provider: "ollama",
    model: "qwen2.5:latest",
    apiBase: "http://localhost:11434/v1",
    params: '{"temperature": 0.7, "maxTokens": 2048}',
    description: "通义千问 2.5 本地部署（Ollama）",
    icon: "i-lucide-cpu",
  },
  {
    id: "ollama-llama3",
    name: "Ollama Llama 3.2",
    provider: "ollama",
    model: "llama3.2:latest",
    apiBase: "http://localhost:11434/v1",
    params: '{"temperature": 0.7, "maxTokens": 2048}',
    description: "Meta Llama 3.2 本地部署（Ollama）",
    icon: "i-lucide-cpu",
  },
  {
    id: "ollama-deepseek",
    name: "Ollama DeepSeek R1",
    provider: "ollama",
    model: "deepseek-r1:latest",
    apiBase: "http://localhost:11434/v1",
    params: '{"temperature": 0.6, "maxTokens": 8192}',
    description: "DeepSeek R1 推理模型（Ollama 本地）",
    icon: "i-lucide-cpu",
  },
  {
    id: "deepseek-api",
    name: "DeepSeek API",
    provider: "openai",
    model: "deepseek-chat",
    apiBase: "https://api.deepseek.com/v1",
    params: '{"temperature": 0.7, "maxTokens": 4096}',
    description: "DeepSeek 云端 API（OpenAI 兼容）",
    icon: "i-lucide-cloud-sun",
  },
  {
    id: "azure-gpt4",
    name: "Azure OpenAI GPT-4",
    provider: "azure",
    model: "gpt-4",
    apiBase: "https://{resource}.openai.azure.com/openai/deployments/{deployment}",
    params: '{"temperature": 0.7, "maxTokens": 4096}',
    description: "Azure 托管的 GPT-4（需替换 resource/deployment）",
    icon: "i-lucide-cloud",
  },
  {
    id: "anthropic-claude",
    name: "Anthropic Claude 3.5",
    provider: "custom",
    model: "claude-3-5-sonnet-latest",
    apiBase: "https://api.anthropic.com/v1",
    params: '{"temperature": 0.7, "maxTokens": 4096}',
    description: "Anthropic Claude 3.5 Sonnet",
    icon: "i-lucide-message-square",
  },
  {
    id: "google-gemini",
    name: "Google Gemini 2.0",
    provider: "custom",
    model: "gemini-2.0-flash",
    apiBase: "https://generativelanguage.googleapis.com/v1beta",
    params: '{"temperature": 0.7, "maxTokens": 4096}',
    description: "Google Gemini 2.0 Flash",
    icon: "i-lucide-sparkles",
  },
];
