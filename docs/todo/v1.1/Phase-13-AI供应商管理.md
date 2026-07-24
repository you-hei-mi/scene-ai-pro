# Phase 13：AI 供应商管理（cc-switch 克隆）

> 目标：数据库驱动的 LLM 供应商配置系统，取代环境变量配置，支持 GUI 管理多供应商

## 任务清单

| # | 任务 | 状态 | 负责人 | 完成日期 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Prisma 迁移 — scene_ai_providers 表 | ✅ | System | 2026-07-20 |
| 2 | 种子数据 — 4 个内置供应商 + 权限 | ✅ | System | 2026-07-20 |
| 3 | CRUD API — 7 个端点 | ✅ | System | 2026-07-20 |
| 4 | 权限中间件 — `/api/ai-providers` 路由映射 | ✅ | System | 2026-07-20 |
| 5 | 前端页面 — 卡片式供应商管理 UI | ✅ | System | 2026-07-20 |
| 6 | 侧边栏菜单 — "AI 供应商" 导航项 | ✅ | System | 2026-07-20 |
| 7 | BFF Chat 代理 — DB 供应商查找 + 解密注入 | ✅ | System | 2026-07-20 |
| 8 | Python 引擎 — 动态客户端创建 + 外部提供商 | ✅ | System | 2026-07-20 |
| 9 | 导入路径修复 — 7 个端点文件 | ✅ | System | 2026-07-20 |
| 10 | Python 类型漏洞修复 — ChatRequest / _get_client | ✅ | System | 2026-07-20 |
| 11 | Bug修复 — params 字段类型处理（JSON.stringify） | ✅ | Codex | 2026-07-20 |
| 12 | Bug修复 — auth.ts 游客权限合并 SCENE_GUEST_PERMISSIONS | ✅ | Codex | 2026-07-20 |
| 13 | cc-switch对标 — 复制供应商功能（API clone.post.ts + 前端按钮） | ✅ | Codex | 2026-07-20 |
| 14 | cc-switch对标 — 卡片 group-hover 悬停样式 (rounded-xl + shadow-md + opacity) | ✅ | Codex | 2026-07-20 |
| 15 | cc-switch对标 — 供应商预设系统 (9 个开箱即用预设) | ✅ | Codex | 2026-07-20 |
| 16 | cc-switch对标 — 搜索栏 + 类型筛选标签页 (5 个筛选标签) | ✅ | Codex | 2026-07-20 |
| 17 | cc-switch对标 — 拖拽排序（替换上下按钮） | ✅ | Codex | 2026-07-20 |
| 18 | cc-switch对标 — 端点连通性测试 | ✅ | Codex | 2026-07-20 |
| 19 | cc-switch对标 — 空状态改进 | ✅ | Codex | 2026-07-20 |

## API 端点

| 方法 | 路径 | 权限 | 描述 |
| :--- | :--- | :--- | :--- |
| GET | `/api/ai-providers` | ai:provider:read | 获取所有供应商（按 sortOrder 降序） |
| POST | `/api/ai-providers` | ai:provider:create | 创建自定义供应商（加密 apiKey） |
| PUT | `/api/ai-providers/:id` | ai:provider:update | 部分更新供应商 |
| DELETE | `/api/ai-providers/:id` | ai:provider:delete | 删除供应商（禁止删除 BUILTIN 类型） |
| PUT | `/api/ai-providers/:id/toggle` | ai:provider:update | 启用/禁用切换 |
| PUT | `/api/ai-providers/:id/default` | ai:provider:update | 设为默认（先清除所有旧默认） |
| PUT | `/api/ai-providers/reorder` | ai:provider:update | 批量更新排序 |
| POST | `/api/ai-providers/:id/clone` | ai:provider:create | 复制供应商（含加密 Key） |
