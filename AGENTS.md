# AGENTS.md —— Scene AI 编码助手指南

本文档为 AI 编码助手（Codex、Copilot 等）提供项目上下文、编码约定和架构约束。

合理使用 Task 工具创建多个子代理来提高开发效率，每个子代理负责一个独立的任务，互不干扰，支持并行开发。

## 项目身份

**Scene AI** 是一套面向私有化、离线网络环境设计的轻量级 AI 应用快速搭建平台。项目代号 `scene-ai`，主应用包名 `@scene-ai/main-app`。核心理念：模块解耦、离线优先、容器化交付、可视化编排、配置可扩展、应用可插拔。

## Monorepo 布局

```
scene-ai/
├── packages/
│   ├── main-app/              # Nuxt 3 主应用 (BFF + 微前端基座)
│   │   ├── pages/             # 文件路由页面
│   │   ├── components/
│   │   │   └── micro-app/     # [核心] 子应用动态加载容器
│   │   ├── composables/       # useAuth / usePermission / useSceneApp
│   │   ├── server/
│   │   │   ├── api/           # Nitro API 路由 (BFF 层)
│   │   │   ├── middleware/    # auth / audit / security
│   │   │   ├── services/      # PathService 等服务层
│   │   │   └── utils/         # prisma / crypto / config / logger
│   │   └── public/scenes/     # 子应用静态资源（默认路径，可配置）
│   ├── sub-app-template/      # 子应用开发模板 (Vite lib 模式)
│   └── shared-types/          # 前后端共享 TS 接口
├── services/
│   └── ai-engine/             # FastAPI Python AI 引擎
│       ├── app/routers/v1/    # mcp / rag / embeddings
│       ├── app/services/      # llm_factory / rag_service / chunking
│       └── tests/             # unit / integration
├── prisma/
│   ├── schema.prisma          # 完整数据模型
│   └── migrations/
├── docker-compose.yml         # 4 容器编排
└── docs/
```

## 技术栈（精确版本）

### 前端与 BFF

| 组件 | 版本 | 用途 |
| :--- | :--- | :--- |
| Vue 3 | 3.4+ | UI 框架 |
| TypeScript | 5.0+ | 类型安全 |
| Nuxt 3 | 3.12+ | 全栈框架 (SSR + BFF) |
| Nuxt UI | v4 | UI 组件库 (基于 Tailwind v4) |
| Tailwind CSS | v4 | 原子化 CSS |
| Prisma | 5.0+ | ORM (SQLite/PostgreSQL) |
| Vitest | 1.0+ | 单元测试 |
| Playwright | 1.40+ | E2E 测试 |

### AI 引擎

| 组件 | 版本 | 用途 |
| :--- | :--- | :--- |
| Python | 3.11 | AI 计算核心 |
| FastAPI | 0.110+ | Web 框架 |
| LangChain | 0.2+ | RAG 编排 |
| ChromaDB | 0.5+ | 离线向量数据库 |
| PGVector | 0.5+ | 生产向量扩展 |
| Pytest | 8.0+ | 单元测试 |

### 基础设施

| 组件 | 版本 |
| :--- | :--- |
| Docker | 24.0+ |
| PostgreSQL | 15-alpine |
| Redis | 7-alpine |
| SQLite | 3.40+ |
| pnpm | 8+ |

## 编码约定

### TypeScript / Vue

- 严格模式 (`strict: true`)
- Vue 组件使用 `<script setup lang="ts">`，组合式 API
- 共享类型放 `packages/shared-types/`，禁止跨包重复定义
- 环境变量通过 `useRuntimeConfig()` 访问，禁止直接 `process.env`
- UI 组件使用 Nuxt UI（`UButton`, `UCard`, `UModal` 等），禁止引入第三方 UI 库

### 子应用开发规则

- 使用 Vite lib 模式打包为 `.es.js`
- `vue` 和 `@nuxt/ui` 必须设为 `external`
- 必须导出 `mount(el, props)` 和 `unmount()` 函数
- 样式必须 `scoped` 或 CSS Modules
- 禁止硬编码颜色值，使用 CSS 变量或 Tailwind 类
- 禁止修改 `body`、`html` 等全局选择器
- 通过 `window.__SCENE_AI__` 或 `inject` 消费主应用能力

### Python

- 所有函数签名带类型注解
- 使用 Pydantic 模型做请求/响应校验
- 日志使用结构化 JSON 格式 (见设计文档 8.4.2)
- 敏感信息必须脱敏（password, token, apiKey, email, ip）

### 数据库

- 所有 Schema 变更通过 Prisma Migration
- 禁止手写 SQL（Prisma 不支持的操作如 PGVector 索引除外）
- Seed 脚本仅用于开发/首次安装引导数据
- 生产强制 PostgreSQL，本地开发用 SQLite

### 安全

- 密码：bcrypt 哈希，盐值 10 轮
- 离线 Token：SHA256 哈希存储，**绝不存储明文**
- API Key：AES-256-CBC 加密后存储
- 路径校验：禁止 `..` 目录遍历，仅允许绝对路径
- 所有 API 响应携带安全头 (X-Content-Type-Options, X-Frame-Options, CSP)

## 架构约束

### 服务通信

```
Browser → [HTTPS] → Nuxt BFF (port 3000)
                        │
                        ├─ [HTTP 内网] → FastAPI AI Engine (port 8000)
                        ├─ [TCP] → PostgreSQL (port 5432)
                        └─ [TCP] → Redis (port 6379)
```

- BFF 与 AI 引擎之间仅通过 HTTP 通信，禁止跨容器文件共享
- 前端不直接调用 AI 引擎，所有请求经 Nuxt BFF 代理转发
- AI 引擎不直接访问数据库，仅通过 BFF 获取必要元数据

### 子应用生命周期

注册 → 构建为 .es.js → 部署至存储路径 → 主应用动态 import() → mount(container, props)。切换场景时必须调用 unmount() 防止内存泄漏。加载期间展示骨架屏，失败展示错误边界 + 重试按钮。子应用的 Vue 实例与主应用共享（vue 设为 external）。

### 配置优先级

数据库 SystemConfig 表 > 环境变量 > 代码默认值。存储路径修改后通过 `PathService.refresh()` 生效。配置缓存 TTL 60 秒，修改时主动清除。URL 前缀仅允许 `/` 开头，物理路径仅允许绝对路径。

## 测试标准

| 层级 | 工具 | 最低覆盖率 |
| :--- | :--- | :--- |
| 后端工具函数 | Vitest | 90% |
| BFF API 路由 | Vitest + @nuxt/test-utils | 70% |
| Python AI 引擎核心 | Pytest + pytest-cov | 75% |
| E2E 黄金路径 | Playwright | 100% |
| Docker 镜像构建 | CI | 每次 PR 构建通过 |

## 开发工作流

- **任务状态同步**：`docs/Scene AI开发计划.md` 是项目的任务清单，所有开发任务均对应其中条目。每完成一项任务后，必须同步更新该条目的状态标记：✅（已完成）、🔄（进行中）、⬜（待开始）。开始新任务时，先将状态标记为 🔄；完成任务后标记为 ✅
- **代码注释规范**：所有代码文件必须补齐标准注释。文件头说明模块用途；类/函数/变量须标注功能说明；逻辑分支添加意图注释；常量、参数、返回值、异常须清晰标注。注释统一使用简洁中文

## 禁止事项

- 子应用中硬编码颜色值
- 子应用中引入 Nuxt 专属模块（如 `useFetch`、`useRuntimeConfig`）
- BFF 层直接导入 Python 代码或反之
- 生产环境使用 `console.log`
- 日志中记录明文 Token、密码、API Key
- API 路由中绕过 auth 中间件
- 同一视图中混用不同级别的圆角

## UI 开发规则

- **优先使用 Nuxt UI 组件**：所有页面开发必须优先使用 Nuxt UI（`@nuxt/ui` v4）提供的组件（`UButton`、`UInput`、`UCard`、`UTable`、`UModal` 等），禁止引入第三方 UI 库
- **禁止外网资源**：项目面向私有化离线环境，禁止引入任何外网资源，包括但不限于：
  - Google Fonts（已在 `nuxt.config.ts` 中通过 `ui.fonts: false` 禁用）
  - 外部 CDN 上的 CSS / JS / 图片
  - Iconify 在线 API（图标必须通过 `@iconify-json/*` 本地安装，由构建时打包）
- **图标使用**：统一使用 `i-lucide-*` 前缀的 Lucide 图标集，确保 `@iconify-json/lucide` 已本地安装
- **组件文档查询规则**：
  - 官方文档地址：[https://ui.nuxt.com](https://ui.nuxt.com)，组件 API 参考 `https://ui.nuxt.com/docs/components/<组件名>`
  - AI 助手在开发前**必须先查询官方文档**，确认组件的 Props、Slots、Events、`#ui` 主题定制字段是否符合预期，禁止凭记忆臆造 API
  - 优先使用 `WebFetch` 抓取组件文档页（如 `https://ui.nuxt.com/docs/components/button`），核实现行版本的准确用法
  - 遇到不确定的 prop 或样式槽时，以官方文档为准，不可使用 v2 旧 API（如 `UFormGroup` 已更名为 `UFormField`）
  - 禁止引入官方文档中标注为 deprecated 或已移除的 API

## 常用命令

```bash
# 开发
pnpm dev
cd services/ai-engine && uvicorn app.main:app --reload --port 8000

# 测试
pnpm test:unit
pnpm test:e2e
cd services/ai-engine && pytest

# 数据库
pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:seed

# 构建与部署
pnpm build
pnpm --filter sub-app-* build
docker build -t scene-ai/main-app:latest -f packages/main-app/Dockerfile .
docker build -t scene-ai/engine:latest -f services/ai-engine/Dockerfile .
docker compose up -d
```
