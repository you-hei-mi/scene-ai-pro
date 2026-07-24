# Scene AI 开发计划（自底向上分层推进）

> 状态标记：✅ 已完成 | 🔄 进行中 | ⬜ 待开始

## 决策摘要

- **推进方式**：自底向上，每层完成后再进入上层
- **AI 引擎**：Phase 0–4 用 Nuxt BFF Mock，Phase 7 再切换真实引擎
- **开发环境**：纯本地（Node + Python venv），Docker 在 Phase 6 引入

## Phase 0：项目骨架搭建

> 目标：Monorepo 可启动，Nuxt 项目跑通，Python 项目可 import

1. ✅ **初始化 pnpm Monorepo 工作空间** — 创建根 `package.json`（含 `dev`/`build`/`test:unit`/`lint` 脚本）、`pnpm-workspace.yaml`（声明 `packages/*`）、`.npmrc`
2. ✅ **创建 `packages/main-app` Nuxt 3 项目** — 手动创建 `nuxt.config.ts`、`app.vue`、`package.json`（包名 `@scene-ai/main-app`）、`tsconfig.json`，验证 `pnpm dev` 可启动
3. ✅ **配置 Nuxt UI v4 + Tailwind CSS v4 + color-mode** — 在 `nuxt.config.ts` 中引入模块，创建 `assets/css/main.css`（按设计文档 §9.8 主题令牌），验证 UI 组件可渲染
4. ✅ **创建 `packages/shared-types`** — 定义 `User`/`Role`/`Permission`/`Skill`/`SubApp` 等基础接口
5. ✅ **创建 `packages/sub-app-template`** — Vite lib 模式配置 + `src/entry.ts`（导出 `mount`/`unmount`）+ `src/App.vue` 模板
6. ✅ **创建 `services/ai-engine` Python 项目** — `requirements.txt`（FastAPI/Uvicorn/LangChain/ChromaDB）、`app/main.py`（最小 FastAPI 应用）、`app/routers/health.py`
7. ✅ **配置代码规范工具** — `.eslintrc.js`（继承 `@nuxt/eslint-config`）、`.prettierrc`、`.editorconfig`、`.husky/pre-commit`（lint-staged）

## Phase 1：数据层

> 目标：Prisma Schema 完整定义，SQLite 本地可建表，Seed 可执行

1. ✅ **编写完整 Prisma Schema** — 按设计文档 §6 创建所有模型（User/Role/Permission/OfflineToken/Skill/SubApp/SystemConfig/AuditLog/KnowledgeBase/Document），provider 为 `sqlite`
2. ✅ **创建初始迁移并生成 Prisma Client** — `prisma migrate dev --name init`，验证 `scene_*.db` 文件生成
3. ✅ **编写 Seed 脚本** — 创建 SuperAdmin 角色 + 4 个预置角色（Operator/User/Auditor）+ 默认权限 + 系统配置默认值（`scenes.storage.path` 等）
4. ✅ **创建 `server/utils/prisma.ts`** — Prisma 客户端单例，`process.env.DATABASE_URL` 读取连接串
5. ✅ **验证数据层端到端** — 运行 `prisma migrate reset` → `prisma generate` → `prisma db seed`，确认所有表和数据正确

## Phase 2：认证与权限（Auth & RBAC）

> 目标：能登录、能生成离线 Token、能校验权限

1. ✅ **实现加密工具 `server/utils/crypto.ts`** — `hashPassword(bcrypt)`/`verifyPassword`/`sha256`/`generateToken(64位hex)`/`encryptAES`/`decryptAES`
2. ✅ **创建认证中间件 `server/middleware/auth.ts`** — 从 `Authorization: Bearer {token}` 提取 Token → SHA256 哈希 → 查 `OfflineToken` 表（非吊销、未过期）→ 注入 `event.context.user`
3. ✅ **创建 `server/api/auth/login.post.ts`** — email + password 登录，验证密码，返回用户信息 + 设置 session
4. ✅ **创建 `composables/useAuth.ts` + `pages/login.vue`** — 登录页面 UI（email/password 表单 + 离线 Token 输入框），登录成功跳转 `/`
5. ✅ **创建离线 Token 管理 API + UI** — `server/api/token/generate.post.ts`（返回64位hex，明文仅一次）、`list.get.ts`（列出用户 Token，显示创建时间/最后使用/状态）、`revoke.delete.ts`（软删除吊销）；对应 `pages/system/tokens.vue` 页面
6. ✅ **创建 RBAC 权限系统** — `composables/usePermission.ts`（`can(action, resource)` 检查）、`server/middleware/permission.ts`（读取用户角色 → 查询权限表 → 判断 ALLOW/DENY）、`pages/system/roles.vue` 角色管理页面

## Phase 3：核心平台 UI

> 目标：主界面框架可看可用，设置有界面，安装向导引导首次部署

1. ✅ **创建 `layouts/default.vue` 主布局** — 侧边栏（296px展开/72px折叠）+ 顶部导航栏（88px高）+ 内容区，玻璃态面板样式（`backdrop-filter: blur(18px)`），按设计文档 §9 主题令牌
2. ✅ **实现主题切换 `components/ThemeToggle.vue`** — 点击太阳/月亮图标切换，圆形剪裁动画（`clip-path: circle()`），子应用自动继承，`prefers-reduced-motion` 尊重
3. ✅ **创建仪表盘 `pages/index.vue`** — 系统概览（子应用数/Skill数/文档数/用户数），最近操作审计日志列表
4. ✅ **创建系统设置页面** — `pages/system/settings.vue`（通用设置：系统名称/Logo/语言/会话超时/登录限制）、`pages/system/storage-settings.vue`（子应用存储路径/URL前缀配置，实时校验路径权限）
5. ✅ **创建安装向导 `pages/install/index.vue`** — 检测数据库表为空时重定向至此；引导步骤：环境检测 → 数据库配置 → 管理员创建 → 完成

## Phase 4：AI 引擎 Mock 层

> 目标：前端对话体验可跑，Mock 数据模拟真实 AI 交互

1. ✅ **创建 BFF Mock 路由** — `server/api/ai/chat.post.ts`（接受 messages + model 参数，返回 Mock 对话响应）、`server/api/ai/rag.post.ts`（接受 query + knowledgeBaseId，返回 Mock RAG 结果含引用片段）
2. ✅ **创建流式 SSE Mock** — `server/api/ai/chat.post.ts` 增加 `stream: true` 分支，使用 `ReadableStream` 逐字推送给前端
3. ✅ **创建健康检查端点** — `server/api/ai/health.get.ts` 返回 Mock 引擎状态
4. ✅ **Nuxt 代理配置** — 在 `nuxt.config.ts` 的 `routeRules` 中添加 `/scene-api/**` → `http://localhost:8000` 代理规则（为 Phase 7 真实引擎预留）

## Phase 5：子应用系统

> 目标：能注册场景、能动态加载子应用、能配置存储路径

1. ✅ **创建 SubApp CRUD API** — `server/api/scenes/index.get.ts`（列表，返回 entryUrl 拼接完整路径）、`index.post.ts`（注册，生成 sceneId）
2. ✅ **实现 `server/services/PathService.ts`** — 单例模式，`getScenePhysicalPath`/`getSceneAccessUrl`/`validatePath`/`writeSceneFile`/`deleteScene`，按设计文档 §13.3.2 实现
3. ✅ **创建 `components/micro-app/SceneContainer.vue`** — 动态 `import()` 加载子应用 `.es.js`，骨架屏加载态、错误边界 + 重试按钮，切换前调用旧实例 `unmount()`
4. ✅ **创建场景管理页面** — `pages/scene-manager/index.vue`（场景列表 CRUD + 状态切换）、`pages/scene-manager/market.vue`（模板市场预留 UI）
5. ✅ **创建存储配置 API + 跨应用通信** — `server/api/config/scenes.put.ts`（仅 SuperAdmin，路径安全校验）、`server/api/config/scenes.get.ts`；`composables/useSceneApp.ts`（暴露 `chat`/`rag`/`getUser`/`can` 方法到 `window.__SCENE_AI__`）

## Phase 6：Skill 注册中心

> 目标：能注册 AI Skill，优先级排序，启用/禁用热生效

1. ✅ **创建 Skill CRUD API** — `server/api/skills/register.post.ts`（operationId 唯一校验，冲突返回 409）、`index.get.ts`（按 priority DESC 排序）、`[id].delete.ts`、`[id]/toggle.put.ts`（启用/禁用）
2. ✅ **创建 Skill 管理页面** — `pages/skill-manager/index.vue`（Skill 列表 + 启用/禁用开关）、`pages/skill-manager/register.vue`（注册表单 + JSON Schema 编辑器）

## Phase 7：审计与日志

> 目标：操作全程可追溯，日志结构化，管理界面可查询

1. ✅ **创建审计中间件 `server/middleware/audit.ts`** — 拦截所有 API 请求，记录 userId/action/durationMs/ip/userAgent/statusCode，写入 AuditLog 表
2. ✅ **创建审计日志查询 API** — `server/api/audit/logs.get.ts`（分页、按 userId/action/startDate/endDate/statusCode 筛选、排序），仅 SuperAdmin/Auditor 角色可访问
3. ✅ **创建审计日志页面** — `pages/system/audit.vue`（表格 + 筛选栏 + 分页器，操作详情弹窗）
4. ✅ **创建结构化日志工具** — `server/utils/logger.ts`（按设计文档 §8.4.2 JSON 格式，含 level/service/traceId/message/metadata，敏感信息脱敏）

## Phase 8：Docker 容器化

> 目标：`docker compose up -d` 一键启动全栈

1. ✅ **编写 `packages/main-app/Dockerfile`** — 多阶段构建（builder → runner），基于 `node:18-alpine`，暴露 3000
2. ✅ **编写 `services/ai-engine/Dockerfile`** — 基于 `python:3.11-slim`，安装 requirements.txt，暴露 8000
3. ✅ **编写 `docker-compose.yml`** — 四服务编排（scene-db + scene-redis + scene-engine + scene-main-app），含 healthcheck、volume 持久化、资源限制
4. ✅ **编写 `docker-compose.dev.yml`** — 开发覆盖（源码挂载热重载、SQLite 替代 PostgreSQL）
5. ✅ **编写运维脚本** — `scripts/backup.sh`（数据库/向量库/上传文件/场景资源备份）、`scripts/deploy-scenes.ts`（子应用部署到配置路径）

## Phase 9：测试与收尾

> 目标：核心路径有测试覆盖，UI 状态完整，达到设计文档 §10 质量标准

1. ✅ **编写单元测试** — `crypto.ts` 所有函数测试（覆盖率 ≥90%），Prisma seed 验证测试
2. ✅ **编写 BFF API 集成测试** — auth 登录流程、Token 生成/吊销流程、Skill 注册/冲突/禁用流程（覆盖率 ≥70%）
3. ✅ **编写 Playwright E2E 测试** — 登录 → 仪表盘 → 创建 Skill → 注册场景 → 切换场景完整黄金路径
4. ✅ **补充加载状态** — 所有页面增加骨架屏（`USkeleton`），子应用加载增加 spinner + 场景名称，长耗时操作增加进度条
5. ✅ **可访问性收尾** — 所有按钮/图标添加 `aria-label`，加载状态添加 `role="status"`，主题切换添加 `aria-live` 通知，骨架屏添加 `aria-hidden="true"`


## v1.1：AI 引擎接入（已新增）

> 目标：Python AI 引擎配置统一、测试覆盖、BFF 代理切换、端到端验证

1. ✅ **统一 Python 配置模块** — 合并 `app/config.py` (Pydantic) 与 `app/core/config.py` (dataclass) 为单一配置源，消除 ChromaDB 路径和 chunk 参数不一致风险
2. ✅ **编写 Python 核心测试** — 36 个 pytest 测试覆盖 document_parser、chunking、config、llm_factory、embedding_factory，全部通过
3. ✅ **BFF 路由切换真实引擎** — `SCENE_AI_ENGINE_MODE=real` 环境变量默认真实模式，chat.post.ts / rag.post.ts / health.get.ts 均已内置真实引擎代理逻辑
4. ✅ **端到端验证** — 启动 Python 引擎 → 注册模型 → 摄入文档 → RAG 查询全链路

## 后续迭代（Phase 10+）

- ✅ **AI 供应商管理** — 数据库驱动 LLM 供应商配置，取代环境变量，支持 GUI 管理多供应商（参照 cc-switch）
- 真实 AI 引擎接入：FastAPI MCP 协调器 → RAG 管道 → 模型降级 → 流式 SSE
- Demo 示例子应用（`sub-app-rag-viewer` 知识库可视化）
- PGVector 迁移（生产环境向量库切换）
- CI/CD 流水线（GitHub Actions）
- 等保合规加固

## 假设

- 本地 Node.js 18+ 和 Python 3.11 已可用（.venv 已创建）
- Phase 0–6 均使用 SQLite 本地数据库，PostgreSQL 在 Docker 阶段才引入
- Mock AI 响应返回硬编码中文对话内容，不调用任何外部 API
- 所有 API 响应携带安全头（设计文档 §8.3.4），在 Phase 2 中间件中统一配置
