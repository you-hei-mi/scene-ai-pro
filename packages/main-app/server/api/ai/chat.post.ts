import type { IChatRequest } from "@scene-ai/shared-types";

/**
 * AI 对话代理端点
 * 通过 SCENE_AI_ENGINE_MODE 环境变量切换模式：
 * - "mock"（默认）：使用本地 Mock 响应
 * - "real"：转发至 Python AI 引擎，并注入供应商配置
 */
export default defineEventHandler(async (event) => {
  const body = await readBody<IChatRequest>(event);
  const stream = body.stream ?? false;
  const engineMode = process.env.SCENE_AI_ENGINE_MODE ?? "mock";

  // 真实引擎模式：代理至 Python FastAPI
  if (engineMode === "real") {
    const engineUrl = process.env.SCENE_AI_ENGINE_URL ?? "http://localhost:8000";
    // 从数据库查找匹配的供应商配置
    const { prisma } = await import("../../utils/prisma");
    const { decryptAES } = await import("../../utils/crypto");
    let providerConfig: { apiBase?: string; apiKey?: string } = {};
    if (body.model) {
      const matched = await prisma.aiProvider.findFirst({
        where: { model: body.model, enabled: true },
      });
      if (matched) {
        providerConfig = {
          apiBase: matched.apiBase,
          apiKey: matched.apiKey ? decryptAES(matched.apiKey) : "",
        };
      }
    }
    if (!providerConfig.apiBase) {
      const defaultProvider = await prisma.aiProvider.findFirst({
        where: { isDefault: true, enabled: true },
      });
      if (defaultProvider) {
        providerConfig = {
          apiBase: defaultProvider.apiBase,
          apiKey: defaultProvider.apiKey ? decryptAES(defaultProvider.apiKey) : "",
        };
      }
    }
    if (stream) {
      setHeader(event, "Content-Type", "text/event-stream");
      setHeader(event, "Cache-Control", "no-cache");
      setHeader(event, "Connection", "keep-alive");
      const response = await fetch(`${engineUrl}/v1/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...body,
          apiBase: providerConfig.apiBase,
          apiKey: providerConfig.apiKey,
        }),
      });
      return sendStream(event, response.body!);
    }
    // 非流式：直接转发
    const response = await fetch(`${engineUrl}/v1/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...body,
        apiBase: providerConfig.apiBase,
        apiKey: providerConfig.apiKey,
      }),
    });
    return response.json();
  }

  if (stream) {
    // SSE stream response
    setHeader(event, "Content-Type", "text/event-stream");
    setHeader(event, "Cache-Control", "no-cache");
    setHeader(event, "Connection", "keep-alive");

    const mockResponse = `您好！我是 Scene AI 的 Mock 助手。您发送了 ${body.messages.length} 条消息。当前模型：${body.model ?? "gpt-4o-mini"}。Stream 流式响应演示中...`;

    const stream = new ReadableStream({
      async start(controller) {
        for (const char of mockResponse) {
          controller.enqueue(`data: ${JSON.stringify({ content: char })}\n\n`);
          await new Promise((r) => setTimeout(r, 30));
        }
        controller.enqueue("data: [DONE]\n\n");
        controller.close();
      },
    });

    return sendStream(event, stream);
  }

  // Non-stream response
  const lastMessage = body.messages[body.messages.length - 1]?.content ?? "";

  return {
    id: `chatcmpl-${Date.now()}`,
    object: "chat.completion",
    created: Math.floor(Date.now() / 1000),
    model: body.model ?? "gpt-4o-mini",
    choices: [
      {
        index: 0,
        message: {
          role: "assistant",
          content: `[Mock] 收到您的消息："${lastMessage.slice(0, 100)}${lastMessage.length > 100 ? "..." : ""}" — 这是 Mock 引擎的回复。真实 AI 引擎将在 Phase 7 接入。`,
        },
        finish_reason: "stop",
      },
    ],
  };
});
