# Phase 4：AI 引擎 Mock 层

> 目标：前端对话体验可跑，Mock 数据模拟真实 AI 交互

## 任务清单

| # | 任务 | 状态 | 负责人 | 完成日期 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 创建 BFF Mock Chat 路由（非流式） | ✅ | System | 2026-07-19 |
| 2 | 创建 BFF Mock RAG 路由 | ✅ | System | 2026-07-19 |
| 3 | 创建流式 SSE Mock 端点 | ✅ | System | 2026-07-19 |
| 4 | 创建健康检查端点 + Nuxt 代理配置 | ✅ | System | 2026-07-19 |

## 验收标准

- [x] POST /api/ai/chat 返回 Mock 对话响应（含伪延迟模拟）
- [x] POST /api/ai/chat?stream=true 逐字推送 SSE 事件流
- [x] POST /api/ai/rag 返回 Mock RAG 结果（含引用片段 + 置信度分数）
- [x] GET /api/ai/health 返回 Mock 引擎状态
- [x] nuxt.config.ts 中已配置 /scene-api/** 代理到 localhost:8000
- [x] 流式响应前端可解析（使用 EventSource 或 fetch + ReadableStream）

## 产出文件

- `server/api/ai/chat.post.ts` — 对话端点（含 stream 分支）
- `server/api/ai/rag.post.ts` — RAG 端点
- `server/api/ai/health.get.ts` — 健康检查

## Mock 数据规范

- **对话响应**：返回预置中文回复，延迟 800-1500ms 模拟推理
- **流式响应**：使用 ReadableStream，每 50-100ms 推送一个中文字符
- **RAG 响应**：返回 3-5 条模拟引用片段，每条含 source/page/content/score
- **健康检查**：返回 { status: "healthy", mock: true, version: "0.1.0-mock" }

## 备注

Mock 层为后续真实 AI 引擎接入预留接口。Mock 与真实接口的请求/响应格式保持一致，切换时仅需修改代理目标。流式 SSE 格式遵循 Server-Sent Events 标准（event: delta / data: JSON）。
