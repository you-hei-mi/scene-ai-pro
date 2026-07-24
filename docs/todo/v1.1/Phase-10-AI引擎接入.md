# Phase 10：AI 引擎接入

> 目标：接入真实 AI 引擎，实现 MCP 多模型协调器与流式对话

## 任务清单

| # | 任务 | 状态 | 负责人 | 完成日期 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | FastAPI MCP 协调器（多模型路由） | ✅ | System | 2026-07-20 | 待分配 | 待定 |
| 2 | Chat Completions 接口实现 | ✅ | System | 2026-07-20 | 待分配 | 待定 |
| 3 | 流式 SSE 推送 | ✅ | System | 2026-07-20 | 待分配 | 待定 |
| 4 | 模型降级与 Fallback 策略 | ✅ | System | 2026-07-20 | 待分配 | 待定 |
| 5 | BFF 代理切换（Mock → 真实引擎） | ✅ | System | 2026-07-20 | 待分配 | 待定 |

## 产出文件

- `services/ai-engine/app/routers/v1/mcp.py`
- `services/ai-engine/app/services/llm_factory.py`
- `services/ai-engine/app/models/chat.py`

## 验收标准

- [x] MCP 协调器支持多模型注册与路由
- [x] Chat 接口支持非流式与流式（SSE）两种模式（SSE）两种模式
- [x] BFF /api/ai/chat 代理至真实引擎（SCENE_AI_ENGINE_MODE=real）

## 备注

v1.0 中 Mock 层代码保留，通过环境变量 `SCENE_AI_ENGINE_MODE=mock|real` 切换。
