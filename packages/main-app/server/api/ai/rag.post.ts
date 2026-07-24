import type { IRagRequest, IRagResponse } from "@scene-ai/shared-types";

/**
 * RAG 检索代理端点
 * SCENE_AI_ENGINE_MODE=mock 使用 Mock 响应，=real 转发至 Python AI 引擎
 */
export default defineEventHandler(async (event) => {
  const body = await readBody<IRagRequest>(event);
  const engineMode = process.env.SCENE_AI_ENGINE_MODE ?? "mock";

  // 真实引擎模式：代理至 Python FastAPI
  if (engineMode === "real") {
    const engineUrl = process.env.SCENE_AI_ENGINE_URL ?? "http://localhost:8000";
    const { prisma } = await import("../../utils/prisma");
    const { decryptAES } = await import("../../utils/crypto");
    let providerConfig: Record<string, string> = {};
    const defaultProvider = await prisma.aiProvider.findFirst({
      where: { isDefault: true, enabled: true },
    });
    if (defaultProvider) {
      providerConfig = {
        apiBase: defaultProvider.apiBase,
        apiKey: defaultProvider.apiKey ? decryptAES(defaultProvider.apiKey) : "",
        provider: defaultProvider.provider,
        model: defaultProvider.model,
      };
    }
    const response = await fetch(`${engineUrl}/v1/rag`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: body.query,
        knowledge_base_id: body.knowledgeBaseId,
        top_k: body.topK ?? 5,
        llm_provider: providerConfig.provider ?? "openai",
        llm_model: providerConfig.model ?? "",
        llm_api_base: providerConfig.apiBase ?? "",
        llm_api_key: providerConfig.apiKey ?? "",
      }),
    });
    if (!response.ok) {
      return {
        answer: `AI 引擎 RAG 查询失败: ${response.status}`,
        sources: [],
        error: await response.text(),
      } satisfies IRagResponse;
    }
    return response.json();
  }

  // Mock 模式
  const mockResponse: IRagResponse = {
    answer: `[Mock RAG] 根据知识库 "${body.knowledgeBaseId}" 检索到的相关内容：这是 Mock 检索增强生成（RAG）的演示响应。查询："${body.query}"。真实 RAG 管道将在接入 AI 引擎后启用。`,
    sources: [
      { fileName: "示例文档-1.md", snippet: `这是与"${body.query}"相关的示例片段...` },
      { fileName: "产品手册-v2.pdf", snippet: "第3章描述了相关功能的使用方法..." },
    ],
  };

  return mockResponse;
});
