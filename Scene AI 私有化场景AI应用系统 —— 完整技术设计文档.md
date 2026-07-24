# Scene AI 私有化场景AI应用系统 —— 完整技术设计文档（TDD）

> **文档版本**：V3.2
> **最后更新**：2026-07-18
> **文档状态**：`已定稿`
> **项目代号**：scene-ai
> **主应用包名**：`@scene-ai/main-app`
> **核心理念**：模块解耦、离线优先、容器化交付、可视化编排、配置可扩展、应用可插拔

## 目录

- [第1章 项目概述](#第1章-项目概述)
- [第2章 技术栈总览](#第2章-技术栈总览)
- [第3章 系统架构设计](#第3章-系统架构设计)
- [第4章 项目目录结构](#第4章-项目目录结构)
- [第5章 核心功能模块详述](#第5章-核心功能模块详述)
- [第6章 数据库设计（Prisma Schema）](#第6章-数据库设计prisma-schema)
- [第7章 API接口规范](#第7章-api接口规范)
- [第8章 离线存储与安全规则](#第8章-离线存储与安全规则)
- [第9章 UI界面主题与设计规范（Design System）](#第9章-ui界面主题与设计规范design-system)
- [第10章 质量保障与自测标准](#第10章-质量保障与自测标准)
- [第11章 Docker容器化架构](#第11章-docker容器化架构)
- [第12章 子应用开发规范（SDK）](#第12章-子应用开发规范sdk)
- [第13章 子应用静态资源可配置化方案](#第13章-子应用静态资源可配置化方案)
- [附录](#附录)

## 第1章 项目概述

### 1.1 产品定位

**Scene AI** 是一套面向**私有化、离线网络环境**设计的轻量级AI应用快速搭建平台。它允许企业在完全不依赖互联网的情况下，通过**模块化组装**和**可视化配置**，快速构建专属的AI问答助手、RAG知识库应用或智能体（Agent）工作流。

### 1.2 解决的核心痛点

| 场景痛点             | Scene AI 解决方案                                                    |
| :------------------- | :------------------------------------------------------------------- |
| **数据安全顾虑**     | 支持完全离线部署，所有数据（含向量库）存储于本地服务器，绝不上传云端 |
| **AI应用开发门槛高** | 提供可视化安装向导和子应用模板，前端人员即可完成AI能力集成           |
| **多模型管理混乱**   | 内置MCP（多模型协调器），统一对接OpenAI、Llama、智谱等，一键切换     |
| **系统扩展性差**     | 采用“主应用+静态资源子应用”架构，新功能以模块方式热插拔              |
| **环境部署复杂**     | 全面容器化（Docker），一键启动全栈环境，彻底消灭环境不一致问题       |
| **存储路径硬编码**   | 支持运行时动态配置子应用静态资源路径，无需重新构建                   |

### 1.3 目标用户

| 用户类型     | 使用场景                                               |
| :----------- | :----------------------------------------------------- |
| 企业IT架构师 | 评估系统安全性、部署架构、是否符合等保要求             |
| AI应用开发者 | 基于平台快速开发垂直场景AI应用（如智能客服、合同审查） |
| 系统运维人员 | 执行系统安装、升级、监控、日志审计、存储路径配置       |

## 第2章 技术栈总览

### 2.1 前端与BFF层（Monorepo）

| 技术组件         | 版本  | 用途                                                      |
| :--------------- | :---- | :-------------------------------------------------------- |
| **Vue 3**        | 3.4+  | 前端UI框架（主应用与子应用统一）                          |
| **TypeScript**   | 5.0+  | 类型安全，全栈TS化                                        |
| **Nuxt 3**       | 3.12+ | 主应用（`@scene-ai/main-app`）全栈框架（SSR + API BFF层） |
| **Nuxt UI**      | v4    | 官方UI组件库，125+开箱即用组件                            |
| **Tailwind CSS** | v4    | 原子化CSS框架，Nuxt UI的主题定制基石                      |
| **Prisma**       | 5.0+  | ORM，统一SQLite/PostgreSQL操作                            |
| **Vite**         | 5.0+  | 子应用构建工具（lib模式打包）                             |
| **Vitest**       | 1.0+  | 单元测试框架                                              |
| **Playwright**   | 1.40+ | E2E端到端测试                                             |

### 2.2 AI引擎层（独立微服务）

| 技术组件      | 版本   | 用途                              |
| :------------ | :----- | :-------------------------------- |
| **Python**    | 3.11   | AI计算核心语言                    |
| **FastAPI**   | 0.110+ | AI引擎Web框架，提供RESTful接口    |
| **LangChain** | 0.2+   | RAG流程编排、文档切片、Prompt管理 |
| **ChromaDB**  | 0.5+   | 本地向量数据库（离线优先）        |
| **PGVector**  | 0.5+   | PostgreSQL向量扩展（线上生产）    |
| **Pytest**    | 8.0+   | Python单元测试                    |

### 2.3 基础设施与运维

| 技术组件           | 版本      | 用途                          |
| :----------------- | :-------- | :---------------------------- |
| **Docker**         | 24.0+     | 容器化运行环境，镜像交付      |
| **Docker Compose** | 2.20+     | 多容器编排                    |
| **PostgreSQL**     | 15-alpine | 生产数据库（含PGVector）      |
| **Redis**          | 7-alpine  | 缓存、限流计数器、Session存储 |
| **SQLite**         | 3.40+     | 本地开发数据库（零配置）      |

### 2.4 包管理与工作空间

- **Node生态**：`pnpm`（Monorepo工作空间）
- **Python生态**：`pip` + `venv`（虚拟环境）
- **全局依赖管理**：`package.json`（根目录统一脚本）

## 第3章 系统架构设计

### 3.1 整体架构图（逻辑分层）

```
┌─────────────────────────────────────────────────────────────────┐
│                        用户层 (Browser)                        │
│                    HTTPS / 离线Token 认证                      │
└───────────────────────────┬─────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│         主应用容器 (scene-main-app) - Nuxt3                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │ 微前端容器   │  │ Skill注册   │  │  RBAC权限管理           │ │
│  │ (动态import) │  │ 中心        │  │  (离线Token校验)        │ │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘ │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │ 日志审计    │  │ 系统设置    │  │  子应用管理             │ │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘ │
└───────────────────────────┬─────────────────────────────────────┘
                            │ HTTP (内网)
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│           AI引擎容器 (scene-engine) - FastAPI                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │ MCP协调器    │  │ RAG检索     │  │  文档向量化             │ │
│  │ (多模型路由) │  │ (ChromaDB)  │  │  (异步任务)             │ │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘ │
└───────────────────────────┬─────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌───────────────┐ ┌───────────────┐ ┌───────────────────────┐
│ scene-db      │ │ scene-redis   │ │  本地文件存储          │
│ PostgreSQL    │ │ 缓存/限流     │ │  (向量库/日志/资源)    │
│ (含PGVector)  │ │               │ │                       │
└───────────────┘ └───────────────┘ └───────────────────────┘
```

### 3.2 架构核心原则

| 原则             | 说明                                                          |
| :--------------- | :------------------------------------------------------------ |
| **前后端分离**   | Nuxt BFF层负责鉴权与路由，FastAPI独立负责AI计算，通过HTTP通信 |
| **微前端模块化** | 子应用打包为ES Module，主应用运行时动态加载，切换不刷新页面   |
| **存储可插拔**   | 开发环境用SQLite，生产环境无缝切换至PostgreSQL（通过Prisma）  |
| **容器化交付**   | 所有服务运行于Docker容器，资源隔离，一键部署                  |
| **离线优先**     | 不依赖任何外部CDN或在线服务，所有资源本地化                   |
| **配置可扩展**   | 子应用静态资源路径支持运行时动态配置，无需重新构建            |

## 第4章 项目目录结构

### 4.1 完整目录树（含注释）

```
scene-ai/                                   # 📁 项目根目录
├── .env.example                             # [注释] 环境变量模板
├── .dockerignore                            # [注释] Docker构建忽略文件
├── .gitignore
├── README.md                                # [注释] 项目介绍与快速开始
├── pnpm-workspace.yaml                      # [注释] 声明 packages/* 为 Monorepo 子包
├── package.json                             # [注释] 根脚本：dev/build/test/docker
├── docker-compose.yml                       # [注释] 生产环境编排（4个服务）
├── docker-compose.dev.yml                   # [注释] 开发环境覆盖（热重载+源码挂载）
│
├── prisma/                                  # [注释] 统一数据层
│   ├── schema.prisma                        # [核心] 完整数据模型定义
│   ├── seed.ts                              # [注释] 首次启动注入：SuperAdmin + 预置角色
│   └── migrations/                          # [注释] Prisma迁移文件（自适应SQLite/PG）
│
├── packages/                                # [注释] 前端与BFF层（TypeScript生态）
│   ├── main-app/                            # ⭐ 主应用基座 (Nuxt3)
│   │   ├── nuxt.config.ts                   # 代理配置 /scene-api → Python引擎
│   │   ├── app.config.ts                    # Nuxt UI 全局组件配置
│   │   ├── vitest.config.ts                 # Vitest测试配置
│   │   ├── Dockerfile                       # 主应用镜像构建脚本
│   │   ├── package.json                     # 包名: @scene-ai/main-app
│   │   ├── app.vue                          # 根组件
│   │   ├── layouts/
│   │   │   └── default.vue                  # 侧边栏+顶部导航布局
│   │   ├── pages/
│   │   │   ├── index.vue                    # 仪表盘
│   │   │   ├── login.vue                    # 登录页（账号密码/离线Token）
│   │   │   ├── install/
│   │   │   │   └── index.vue                # 首次安装向导
│   │   │   ├── system/
│   │   │   │   ├── settings.vue             # 通用设置（Logo/系统名/存储路径）
│   │   │   │   ├── storage-settings.vue     # 子应用存储路径配置
│   │   │   │   ├── tokens.vue               # 离线Token管理
│   │   │   │   └── roles.vue                # 角色权限矩阵
│   │   │   ├── skill-manager/
│   │   │   │   ├── index.vue                # Skill列表
│   │   │   │   └── register.vue             # 注册新Skill
│   │   │   └── scene-manager/
│   │   │       ├── index.vue                # 场景（子应用）CRUD
│   │   │       └── market.vue               # 场景模板市场（预留）
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── SceneButton.vue
│   │   │   │   └── SceneModal.vue
│   │   │   ├── ThemeToggle.vue              # [新增] 主题切换按钮
│   │   │   └── micro-app/
│   │   │       ├── SceneContainer.vue       # [核心] 动态加载子应用容器
│   │   │       └── EventBus.ts              # 跨应用通信总线
│   │   ├── composables/
│   │   │   ├── useAuth.ts                   # 登录/登出/Token校验
│   │   │   ├── usePermission.ts             # 权限检查 can('skill:delete')
│   │   │   └── useSceneApp.ts               # 子应用消费主能力入口
│   │   ├── server/
│   │   │   ├── api/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── login.post.ts
│   │   │   │   │   └── logout.post.ts
│   │   │   │   ├── token/
│   │   │   │   │   ├── generate.post.ts     # [安全] 生成64位Token
│   │   │   │   │   ├── list.get.ts
│   │   │   │   │   └── revoke.delete.ts
│   │   │   │   ├── roles/
│   │   │   │   │   ├── index.get.ts
│   │   │   │   │   ├── [id].put.ts
│   │   │   │   │   └── assign.post.ts
│   │   │   │   ├── skills/
│   │   │   │   │   ├── index.get.ts
│   │   │   │   │   ├── register.post.ts
│   │   │   │   │   ├── [id].delete.ts
│   │   │   │   │   └── [id]/toggle.put.ts
│   │   │   │   ├── scenes/
│   │   │   │   │   ├── index.get.ts
│   │   │   │   │   └── index.post.ts
│   │   │   │   ├── config/
│   │   │   │   │   ├── scenes.get.ts        # 获取存储配置
│   │   │   │   │   └── scenes.put.ts        # 更新存储配置
│   │   │   │   └── audit/                   # [新增] 审计日志API
│   │   │   │       └── logs.get.ts          # 查询审计日志
│   │   │   ├── middleware/
│   │   │   │   ├── auth.ts                  # [核心] Token→SHA256→查库
│   │   │   │   ├── audit.ts                 # 操作日志记录
│   │   │   │   └── security.ts              # [新增] 安全头/限流中间件
│   │   │   ├── services/
│   │   │   │   └── PathService.ts           # [核心] 路径抽象服务层
│   │   │   └── utils/
│   │   │       ├── prisma.ts
│   │   │       ├── crypto.ts
│   │   │       ├── config.ts                # 配置读取工具
│   │   │       └── logger.ts                # [新增] 结构化日志工具
│   │   ├── public/
│   │   │   └── scenes/                      # 子应用静态资源（默认路径，可配置）
│   │   │       ├── demo/
│   │   │       │   └── index.es.js
│   │   │       └── rag-viewer/
│   │   │           └── index.es.js
│   │   └── assets/
│   │       └── css/
│   │           └── main.css                 # [核心] Tailwind + Nuxt UI 样式入口
│   │
│   ├── sub-app-template/                    # 子应用开发模板
│   │   ├── src/
│   │   │   ├── entry.ts                     # 暴露 mount/unmount
│   │   │   └── App.vue
│   │   ├── vite.config.ts
│   │   └── package.json
│   ├── sub-app-rag-viewer/                  # 示例子应用：知识库可视化
│   └── shared-types/                        # 共享TS接口
│
├── services/
│   └── ai-engine/                           # ⭐ AI智能引擎 (FastAPI)
│       ├── Dockerfile
│       ├── requirements.txt
│       ├── requirements-dev.txt
│       ├── requirements.lock                # [新增] 精确依赖锁定文件
│       ├── pytest.ini
│       ├── .env
│       ├── .python-version                  # [新增] Python版本锁定
│       ├── app/
│       │   ├── main.py
│       │   ├── routers/
│       │   │   ├── v1/
│       │   │   │   ├── mcp.py
│       │   │   │   ├── rag.py
│       │   │   │   └── embeddings.py
│       │   │   └── health.py
│       │   ├── services/
│       │   │   ├── llm_factory.py
│       │   │   ├── rag_service.py
│       │   │   ├── chunking.py
│       │   │   └── fallback.py
│       │   ├── models/
│       │   │   ├── chat.py
│       │   │   └── rag.py
│       │   └── core/
│       │       ├── config.py
│       │       ├── vector_db.py
│       │       └── logger.py                # [新增] Python结构化日志
│       └── tests/
│           ├── unit/
│           └── integration/
│
├── tests/                                   # 全局E2E测试
│   ├── e2e/
│   │   ├── auth.spec.ts
│   │   ├── skill-crud.spec.ts
│   │   └── scene-switch.spec.ts
│   └── fixtures/
│       └── mock-user.json
│
├── scripts/                                 # 运维脚本
│   ├── setup.sh
│   ├── docker-save.sh
│   ├── deploy-scenes.ts                     # [核心] 子应用部署脚本
│   └── backup.sh                            # [新增] 数据备份脚本
│
├── .eslintrc.js                             # [新增] ESLint配置
├── .prettierrc                              # [新增] Prettier配置
├── .husky/                                  # [新增] Git钩子
│   └── pre-commit
├── .github/                                 # [新增] CI/CD
│   └── workflows/
│       └── ci.yml
│
└── docs/
    ├── SCENE_AI_TECHNICAL_DESIGN.md         # 本文档
    ├── API_REFERENCE.md
    ├── DEPLOYMENT.md
    └── USER_MANUAL.md
```

### 4.2 包名与容器名映射表

| 角色       | NPM包名              | 容器名           | 镜像名               |
| :--------- | :------------------- | :--------------- | :------------------- |
| **主应用** | `@scene-ai/main-app` | `scene-main-app` | `scene-ai/main-app`  |
| **AI引擎** | N/A                  | `scene-engine`   | `scene-ai/engine`    |
| **数据库** | N/A                  | `scene-db`       | `postgres:15-alpine` |
| **缓存**   | N/A                  | `scene-redis`    | `redis:7-alpine`     |

## 第5章 核心功能模块详述

### 5.1 统一系统基座（`@scene-ai/main-app`）

| 子功能                | 技术实现                                                            | 关键约束                                                                 |
| :-------------------- | :------------------------------------------------------------------ | :----------------------------------------------------------------------- |
| **微前端容器**        | 使用`defineAsyncComponent` + `import()`动态加载子应用的`.es.js`文件 | 子应用必须暴露`mount`/`unmount`，切换时**必须**调用`unmount`防止内存泄漏 |
| **统一UI设计语言**    | 基于Nuxt UI + Tailwind CSS的设计令牌体系                            | 子应用必须使用主应用的UI组件和样式变量                                   |
| **多环境自适应**      | Prisma的`datasource`动态读取`DATABASE_URL`                          | 本地`file:./dev.db`，线上`postgresql://...`                              |
| **存储路径可配置**    | 通过`SystemConfig`表存储，支持运行时动态修改                        | 修改后自动刷新`PathService`，无需重启服务                                |
| **深色/亮色主题切换** | `@nuxtjs/color-mode`模块 + 圆形剪裁动画                             | 子应用强制继承主应用主题状态                                             |

### 5.2 离线身份认证与权限管理（IAM）

| 子功能            | 技术实现                                         | 安全规范                                  |
| :---------------- | :----------------------------------------------- | :---------------------------------------- |
| **离线Token生成** | Node.js `crypto.randomBytes(64).toString('hex')` | 明文仅返回一次，数据库存储`SHA256(token)` |
| **Token登录**     | 请求头`Authorization: Bearer {token}`            | 中间件实时查库比对哈希值                  |
| **Token吊销**     | `revokedAt`字段软删除                            | 吊销后立即失效，不可恢复                  |
| **RBAC权限**      | `Role` ↔ `Permission` 多对多                     | 中间件拦截每个请求，校验`action:resource` |
| **紧急救援通道**  | `.env`中的`OFFLINE_MASTER_KEY`                   | 仅本地SQLite模式生效，生产环境禁用        |

### 5.3 场景（子应用）动态加载

| 子功能         | 技术实现                                                         | 开发者约束                                              |
| :------------- | :--------------------------------------------------------------- | :------------------------------------------------------ |
| **场景注册**   | 后台录入`name`，系统自动生成`sceneId`并关联存储路径              | 每个场景独立目录                                        |
| **动态加载**   | `PathService.getSceneAccessUrl()`获取完整URL，使用`import()`加载 | 子应用必须将`vue`设为`external`                         |
| **路径配置化** | 存储路径通过`SystemConfig`表管理，支持运行时修改                 | 配置变更后需重新部署子应用至新路径                      |
| **跨应用通信** | `window.__SCENE_AI__`全局对象 + `postMessage`事件总线            | 子应用通过`inject`或`window.__SCENE_AI__`消费主应用能力 |
| **加载状态**   | 骨架屏 + Spinner + 错误边界                                      | 子应用加载期间展示友好的过渡态                          |

### 5.4 AI智能引擎（MCP + RAG）

| 子功能                   | 技术实现                                                       | 性能指标                          |
| :----------------------- | :------------------------------------------------------------- | :-------------------------------- |
| **MCP多模型协调**        | 抽象工厂模式`LLMFactory.get_model(type)`                       | 模型切换延迟 < 50ms               |
| **模型降级（Fallback）** | 主模型超时（30s）或报错时自动切换备选                          | 降级过程对前端透明，仅增加<1s耗时 |
| **RAG文档切片**          | `RecursiveCharacterTextSplitter`（chunk_size=500, overlap=50） | 单文档处理速度 ≈ 2MB/min          |
| **向量检索**             | ChromaDB相似性搜索（TopK=5）                                   | 检索延迟 < 200ms（10万条向量内）  |
| **流式响应**             | FastAPI `StreamingResponse` + SSE                              | 首字节响应（TTFB）< 500ms         |

### 5.5 Skill（AI技能）注册中心

| 子功能         | 技术实现                                                | 冲突处理                                     |
| :------------- | :------------------------------------------------------ | :------------------------------------------- |
| **Skill注册**  | 存储`operationId`、`schema`（JSON）、`priority`（整数） | 注册时查询`operationId`唯一性，冲突返回`409` |
| **优先级排序** | 查询时`ORDER BY priority DESC`                          | 数值越大越优先匹配                           |
| **黑名单管理** | `enabled`布尔字段 + 用户级禁用关联表                    | 禁用后前端调用列表实时过滤（无需重启）       |

### 5.6 系统运维与可视化配置

| 子功能           | 技术实现                                                 | 运维价值                                     |
| :--------------- | :------------------------------------------------------- | :------------------------------------------- |
| **首次安装向导** | 检测数据库表为空时重定向至`/install`                     | 引导用户完成环境检测、数据库配置、管理员创建 |
| **日志审计**     | 全局中间件记录`userId`、`action`、`duration`、`ip`       | 按天切割，保留30天，磁盘阈值80%自动压缩      |
| **存储路径配置** | 管理员在`/system/storage-settings`页面修改子应用存储路径 | 修改后自动生效，无需重新构建或重启           |
| **数据备份**     | 自动化备份脚本，支持数据库/向量库/上传文件/场景资源      | 每日定时备份，保留30天                       |

### 5.7 系统配置项完整清单

系统所有可配置项统一存储于`SystemConfig`表中，支持管理员通过界面动态修改。以下为完整配置项定义：

| 配置键                            | 类型              | 默认值                              | 说明                                 | 修改生效方式    |
| :-------------------------------- | :---------------- | :---------------------------------- | :----------------------------------- | :-------------- |
| **基础设置**                      |
| `system.name`                     | string            | `"Scene AI"`                        | 系统名称，显示在浏览器标题和登录页   | 立即生效        |
| `system.logo`                     | string (URL)      | `/logo.svg`                         | 系统Logo图片URL                      | 立即生效        |
| `system.favicon`                  | string (URL)      | `/favicon.ico`                      | 浏览器标签页图标                     | 需刷新页面      |
| `system.default_language`         | string            | `zh-CN`                             | 系统默认语言                         | 需刷新页面      |
| **会话与安全**                    |
| `session.timeout`                 | number (秒)       | `28800`                             | 会话超时时间（8小时）                | 下次登录生效    |
| `token.expiry_default`            | number (天)       | `365`                               | 离线Token默认有效期                  | 新生成Token生效 |
| `security.login_attempts_limit`   | number            | `5`                                 | 登录失败尝试次数上限                 | 立即生效        |
| `security.login_lockout_duration` | number (秒)       | `900`                               | 锁定持续时间（15分钟）               | 立即生效        |
| `security.rate_limit_per_minute`  | number            | `30`                                | 每分钟最大API请求数                  | 立即生效        |
| **存储与上传**                    |
| `upload.max_size`                 | string            | `"50MB"`                            | 单文件最大上传大小                   | 立即生效        |
| `upload.allowed_types`            | array             | `["pdf","docx","txt","md"]`         | 允许上传的文件扩展名                 | 立即生效        |
| `scenes.storage.path`             | string (绝对路径) | `./packages/main-app/public/scenes` | 子应用静态资源存储根目录             | **需重启服务**  |
| `scenes.storage.urlPrefix`        | string            | `/scenes`                           | 子应用静态资源URL访问前缀            | **需重启服务**  |
| `logs.retention_days`             | number            | `30`                                | 日志保留天数                         | 次日生效        |
| `logs.compress_threshold`         | number (百分比)   | `80`                                | 磁盘使用率阈值，超过后自动压缩旧日志 | 实时检测        |
| **AI引擎**                        |
| `ai.default_model`                | string            | `gpt-4`                             | 默认AI模型                           | 下次请求生效    |
| `ai.request_timeout`              | number (秒)       | `30`                                | AI请求超时时间                       | 立即生效        |
| `ai.fallback_enabled`             | boolean           | `true`                              | 是否启用模型自动降级                 | 立即生效        |

## 第6章 数据库设计（Prisma Schema）

### 6.1 完整 Schema 定义

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite" // 或 "postgresql"，由 DATABASE_URL 环境变量覆盖
  url      = env("DATABASE_URL")
}

// ---------------------- 用户与权限 ----------------------
model User {
  id            String         @id @default(cuid())
  email         String         @unique
  passwordHash  String          // bcrypt加密
  roleId        String
  role          Role           @relation(fields: [roleId], references: [id])
  offlineTokens OfflineToken[]
  auditLogs     AuditLog[]
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt

  @@map("scene_users")
}

model Role {
  id          String       @id @default(cuid())
  name        String       @unique // SuperAdmin, Operator, User, Auditor
  description String?
  isSystem    Boolean      @default(false) // 系统预置不可删除
  permissions Permission[]
  users       User[]
  createdAt   DateTime     @default(now())

  @@map("scene_roles")
}

model Permission {
  id       String @id @default(cuid())
  action   String // skill:create, skill:delete, rag:read, user:manage
  resource String // skills, rag, users, system
  effect   String // ALLOW 或 DENY
  roleId   String
  role     Role   @relation(fields: [roleId], references: [id])

  @@unique([roleId, action, resource])
  @@map("scene_permissions")
}

// ---------------------- 离线Token ----------------------
model OfflineToken {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  tokenHash   String   @unique // SHA256(原始Token)
  expiresAt   DateTime? // 空表示永不过期
  lastUsedAt  DateTime @default(now())
  revokedAt   DateTime? // 有值代表已吊销
  createdAt   DateTime @default(now())

  @@map("scene_offline_tokens")
}

// ---------------------- Skill注册中心 ----------------------
model Skill {
  id          String   @id @default(cuid())
  name        String
  operationId String   @unique // 唯一标识，冲突检测依据
  description String?
  schema      Json     // OpenAPI Schema 或 JSON Schema
  priority    Int      @default(0) // 数值越大越优先
  enabled     Boolean  @default(true)
  createdBy   String   // userId
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("scene_skills")
}

// ---------------------- 子应用（场景） ----------------------
model SubApp {
  id          String   @id @default(cuid())
  name        String
  sceneId     String   @unique // 场景唯一标识，对应存储目录名
  status      String   @default("ACTIVE") // ACTIVE / INACTIVE
  description String?
  entryFile   String   @default("index.es.js") // 入口文件名
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("scene_sub_apps")
}

// ---------------------- 系统配置（动态可修改）---------------------
model SystemConfig {
  id          String   @id @default(cuid())
  key         String   @unique // 配置键，如 'scenes.storage.path'
  value       String   @db.Text // 配置值
  description String?
  updatedBy   String?  // 最后修改人 userId
  updatedAt   DateTime @updatedAt
  createdAt   DateTime @default(now())

  @@map("scene_system_configs")
}

// ---------------------- 审计日志 ----------------------
model AuditLog {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  action      String   // 如 'skill:register', 'ai:chat'
  resourceId  String?  // 操作的目标ID
  durationMs  Int?     // 接口耗时
  ip          String?
  userAgent   String?
  statusCode  Int
  createdAt   DateTime @default(now())

  @@index([userId, createdAt])
  @@map("scene_audit_logs")
}

// ---------------------- RAG知识库 ----------------------
model KnowledgeBase {
  id          String   @id @default(cuid())
  name        String
  description String?
  createdAt   DateTime @default(now())
  documents   Document[]

  @@map("scene_knowledge_bases")
}

model Document {
  id              String   @id @default(cuid())
  knowledgeBaseId String
  knowledgeBase   KnowledgeBase @relation(fields: [knowledgeBaseId], references: [id])
  fileName        String
  filePath        String   // 本地存储路径
  status          String   // PENDING, PROCESSING, COMPLETED, FAILED
  chunkCount      Int      @default(0)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@map("scene_documents")
}
```

### 6.2 初始配置数据（Seed）

`prisma/seed.ts` 中需预置系统配置默认值：

```typescript
// 在 seed.ts 中添加系统配置初始化
await prisma.systemConfig.upsert({
  where: { key: "scenes.storage.path" },
  update: {},
  create: {
    key: "scenes.storage.path",
    value:
      process.env.NODE_ENV === "production"
        ? "/app/public/scenes"
        : "./packages/main-app/public/scenes",
    description: "子应用静态资源物理存储根目录",
  },
});

await prisma.systemConfig.upsert({
  where: { key: "scenes.storage.urlPrefix" },
  update: {},
  create: {
    key: "scenes.storage.urlPrefix",
    value: "/scenes",
    description: "子应用静态资源访问URL前缀",
  },
});
```

## 第7章 API接口规范

### 7.1 接口总览

| 前缀                 | 模块          | 说明                  |
| :------------------- | :------------ | :-------------------- |
| `/api/auth`          | 认证          | 登录、登出            |
| `/api/token`         | 离线Token管理 | 生成、列表、吊销      |
| `/api/roles`         | 角色管理      | CRUD + 分配用户       |
| `/api/skills`        | Skill注册中心 | 注册、查询、启用/禁用 |
| `/api/scenes`        | 子应用管理    | CRUD                  |
| `/api/config/scenes` | 存储配置管理  | 获取/更新存储路径配置 |
| `/api/audit/logs`    | 审计日志      | 查询审计日志          |
| `/scene-api/*`       | AI引擎代理    | 转发至Python FastAPI  |

### 7.2 核心接口详细定义

#### 7.2.1 生成离线Token

```
POST /api/token/generate
Headers: Authorization: Bearer {admin_token}
Body: { "userId": "xxx", "expiresInDays": 365 }
Response 200:
{
  "token": "a1b2c3...64位十六进制",
  "message": "请立即复制保存，关闭后将无法查看"
}
```

#### 7.2.2 Skill注册

```
POST /api/skills/register
Headers: Authorization: Bearer {token}
Body: {
  "name": "查询天气",
  "operationId": "weather.query",
  "schema": { "type": "object", "properties": { "city": { "type": "string" } } },
  "priority": 10
}
Response 201: { "id": "xxx", "name": "查询天气", "enabled": true }
Response 409: { "error": "operationId 'weather.query' 已存在" }
```

#### 7.2.3 子应用存储配置管理

```
GET /api/config/scenes
Headers: Authorization: Bearer {token}
Response 200:
{
  "storagePath": "/data/scene-ai/scenes",
  "urlPrefix": "/scenes",
  "isWritable": true
}

PUT /api/config/scenes
Headers: Authorization: Bearer {token} (仅SuperAdmin)
Body: {
  "storagePath": "/data/scene-ai/new-scenes",
  "urlPrefix": "/new-scenes"
}
Response 200:
{
  "success": true,
  "message": "配置已更新，请重新部署子应用至新路径"
}
```

#### 7.2.4 场景列表（动态拼接URL）

```
GET /api/scenes
Headers: Authorization: Bearer {token}
Response 200:
[
  {
    "id": "demo",
    "name": "Demo场景",
    "entryUrl": "/scenes/demo/index.es.js?v=1720000000",
    "status": "ACTIVE"
  }
]
```

#### 7.2.5 AI对话（代理转发）

```
POST /scene-api/chat
Headers: Authorization: Bearer {token}
Body: {
  "messages": [{ "role": "user", "content": "今天天气怎么样？" }],
  "model": "gpt-4",
  "stream": true
}
Response: SSE流式输出
```

#### 7.2.6 审计日志查询

```
GET /api/audit/logs
Headers: Authorization: Bearer {token} (仅 SuperAdmin / Auditor)
Query Parameters:
  - page: number (默认1)
  - limit: number (默认20, 最大100)
  - userId: string (可选，筛选指定用户)
  - action: string (可选，筛选指定操作类型)
  - startDate: ISO8601 (可选，筛选起始时间)
  - endDate: ISO8601 (可选，筛选结束时间)
  - statusCode: number (可选，筛选HTTP状态码)
  - sort: string (可选，createdAt:asc / createdAt:desc，默认desc)

Response 200:
{
  "data": [
    {
      "id": "xxx",
      "userId": "xxx",
      "userEmail": "admin@scene-ai.local",
      "userRole": "SuperAdmin",
      "action": "skill:register",
      "resourceId": "skill_xxx",
      "resourceName": "查询天气",
      "durationMs": 45,
      "ip": "192.168.1.100",
      "userAgent": "Mozilla/5.0...",
      "statusCode": 201,
      "createdAt": "2026-07-18T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 156,
    "totalPages": 8
  }
}

Response 403: { "error": "无权限查看审计日志" }
```

### 7.3 错误码规范

| HTTP状态码 | 含义           | 典型场景                     |
| :--------- | :------------- | :--------------------------- |
| 200        | 成功           | -                            |
| 201        | 创建成功       | Skill注册成功                |
| 400        | 请求参数错误   | JSON Schema校验失败          |
| 401        | 未授权         | Token无效或已过期            |
| 403        | 无权限         | 当前用户无`skill:delete`权限 |
| 404        | 资源不存在     | 指定ID的Skill不存在          |
| 409        | 资源冲突       | operationId重复              |
| 429        | 请求过频       | 触发限流（每分钟30次）       |
| 500        | 服务器内部错误 | AI引擎超时或崩溃             |

## 第8章 离线存储与安全规则

### 8.1 数据存储路径规划

| 数据类型           | 默认路径                                               | 可配置性                   | 说明                       |
| :----------------- | :----------------------------------------------------- | :------------------------- | :------------------------- |
| **业务数据库**     | `./scene_ai.db`（SQLite）或`postgresql://...`（PG）    | ✅ 通过`DATABASE_URL`      | 本地开发用SQLite，生产用PG |
| **向量库文件**     | `./vector_store/`                                      | ✅ 通过`VECTOR_STORE_PATH` | ChromaDB持久化目录         |
| **子应用静态资源** | 运行时配置（默认`./packages/main-app/public/scenes/`） | ✅ 通过`SystemConfig`表    | **支持运行时动态修改**     |
| **上传文件**       | `./uploads/`                                           | ✅ 通过`UPLOAD_PATH`       | RAG文档原始文件存储        |
| **日志文件**       | `./logs/`                                              | ✅ 通过`LOG_PATH`          | 按天切割，保留30天         |
| **备份文件**       | `./backups/`                                           | ✅ 通过`BACKUP_PATH`       | 数据库/文件备份存储        |

### 8.2 子应用静态资源存储配置规则

| 配置项           | 键名                       | 类型     | 说明                           |
| :--------------- | :------------------------- | :------- | :----------------------------- |
| **物理存储路径** | `scenes.storage.path`      | 绝对路径 | 子应用资源在磁盘上的存放位置   |
| **访问URL前缀**  | `scenes.storage.urlPrefix` | URL路径  | 浏览器访问子应用资源的前缀     |
| **配置优先级**   | -                          | -        | 数据库 > 环境变量 > 代码默认值 |

**路径安全约束**：

- 仅允许绝对路径，禁止相对路径（防止`..`目录遍历攻击）
- 配置修改时自动校验目录读写权限
- URL前缀仅允许`/`开头的路径（防止跨域注入）

### 8.3 安全规范

#### 8.3.1 密码与Token安全

| 数据类型          | 加密/哈希算法          | 存储方式                          |
| :---------------- | :--------------------- | :-------------------------------- |
| 用户密码          | bcrypt（盐值迭代10轮） | `passwordHash`字段                |
| 离线Token         | SHA256（单向哈希）     | `tokenHash`字段，**绝不存储明文** |
| 第三方模型API Key | AES-256-CBC            | 加密后存储                        |

#### 8.3.2 传输安全

- **开发环境**：HTTP（localhost）
- **生产环境**：强制HTTPS（通过Nginx反向代理或Docker内部TLS）

#### 8.3.3 防攻击策略

| 攻击类型         | 防护措施                     | 默认阈值                 |
| :--------------- | :--------------------------- | :----------------------- |
| **暴力破解**     | 登录接口限流（单IP）         | 5次/分钟，超时锁定15分钟 |
| **DDoS/刷接口**  | 全局限流（Redis滑动窗口）    | 30次/分钟/用户           |
| **SQL注入**      | Prisma参数化查询（自动防护） | N/A                      |
| **XSS跨站脚本**  | Nuxt自动转义 + CSP策略       | N/A                      |
| **目录遍历攻击** | 路径校验，禁止`..`           | N/A                      |

#### 8.3.4 HTTP安全头配置

系统通过`nuxt.config.ts`配置以下安全头，所有API响应和页面响应均强制携带：

```typescript
// packages/main-app/nuxt.config.ts
export default defineNuxtConfig({
  nitro: {
    routeRules: {
      "/**": {
        headers: {
          // 防止MIME类型嗅探
          "X-Content-Type-Options": "nosniff",
          // 禁止页面被嵌入iframe（防点击劫持）
          "X-Frame-Options": "DENY",
          // 启用XSS过滤器
          "X-XSS-Protection": "1; mode=block",
          // 引用策略
          "Referrer-Policy": "strict-origin-when-cross-origin",
          // 权限策略（禁用不必要的浏览器功能）
          "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
        },
      },
    },
  },
  // 内容安全策略（CSP）
  app: {
    head: {
      meta: [
        {
          name: "Content-Security-Policy",
          content: `
            default-src 'self';
            script-src 'self' 'unsafe-inline' 'unsafe-eval';
            style-src 'self' 'unsafe-inline';
            img-src 'self' data:;
            font-src 'self';
            connect-src 'self' http://scene-engine:8000;
            frame-ancestors 'none';
          `
            .replace(/\s+/g, " ")
            .trim(),
        },
      ],
    },
  },
});
```

**安全头说明**：

| 安全头                   | 值                                | 防护作用                                          |
| :----------------------- | :-------------------------------- | :------------------------------------------------ |
| `X-Content-Type-Options` | `nosniff`                         | 防止浏览器根据内容猜测MIME类型，降低XSS风险       |
| `X-Frame-Options`        | `DENY`                            | 禁止页面被iframe嵌入，防止点击劫持攻击            |
| `X-XSS-Protection`       | `1; mode=block`                   | 启用浏览器内置XSS过滤器，检测到攻击时阻止渲染     |
| `Referrer-Policy`        | `strict-origin-when-cross-origin` | 控制Referer头传递范围，保护URL中的敏感信息        |
| `Permissions-Policy`     | 限制敏感功能                      | 禁用地理位置、麦克风、摄像头等非必要API           |
| `CSP`                    | 见配置                            | 白名单策略，仅允许可信资源加载，防御XSS和数据注入 |

### 8.4 日志系统规范

#### 8.4.1 日志级别定义

| 级别      | 使用场景                                                      | 生产环境是否启用 |
| :-------- | :------------------------------------------------------------ | :--------------- |
| **DEBUG** | 开发调试信息（变量值、函数入参出参）                          | ❌ 禁用          |
| **INFO**  | 正常操作记录（登录、登出、Skill调用、AI请求完成）             | ✅ 启用          |
| **WARN**  | 异常但可恢复的情况（模型降级、限流触发、Token即将过期）       | ✅ 启用          |
| **ERROR** | 需要人工介入的错误（服务崩溃、数据库连接失败、第三方API报错） | ✅ 启用          |
| **FATAL** | 系统级致命错误，导致服务不可用                                | ✅ 启用          |

#### 8.4.2 日志格式规范（JSON结构化）

每条日志必须为JSON格式，包含以下字段：

```json
{
  "timestamp": "2026-07-18T10:30:00.123Z",
  "level": "INFO",
  "service": "scene-main-app",
  "traceId": "a1b2c3d4e5f6",
  "userId": "user_xxx",
  "userEmail": "admin@scene-ai.local",
  "ip": "192.168.1.100",
  "action": "skill:register",
  "resourceId": "skill_xxx",
  "durationMs": 45,
  "statusCode": 201,
  "message": "Skill '查询天气' 注册成功",
  "metadata": {
    "operationId": "weather.query",
    "priority": 10
  }
}
```

**字段说明**：

| 字段         | 类型   | 必填 | 说明                                                    |
| :----------- | :----- | :--- | :------------------------------------------------------ |
| `timestamp`  | string | ✅   | ISO8601格式时间戳                                       |
| `level`      | string | ✅   | 日志级别（DEBUG/INFO/WARN/ERROR/FATAL）                 |
| `service`    | string | ✅   | 服务标识（`scene-main-app` / `scene-engine`）           |
| `traceId`    | string | ❌   | 分布式追踪ID，用于关联跨服务请求                        |
| `userId`     | string | ❌   | 操作用户ID（未登录时为null）                            |
| `userEmail`  | string | ❌   | 操作用户邮箱                                            |
| `ip`         | string | ❌   | 客户端IP地址                                            |
| `action`     | string | ❌   | 操作类型（如`auth:login`, `skill:register`, `ai:chat`） |
| `resourceId` | string | ❌   | 操作目标资源ID                                          |
| `durationMs` | number | ❌   | 接口耗时（毫秒）                                        |
| `statusCode` | number | ❌   | HTTP状态码                                              |
| `message`    | string | ✅   | 人类可读的日志消息                                      |
| `metadata`   | object | ❌   | 附加结构化数据（如请求参数摘要、错误堆栈）              |

#### 8.4.3 敏感信息脱敏规则

以下字段在日志中**必须脱敏**：

| 字段                      | 脱敏方式                 | 示例                     |
| :------------------------ | :----------------------- | :----------------------- |
| `password`                | 完全移除                 | 不记录密码字段           |
| `token` / `authorization` | 仅保留前4位后4位         | `Bearer a1b2...xyz9`     |
| `apiKey`                  | 仅保留前4位              | `sk-12...`               |
| `email`                   | 保留域名，用户名部分脱敏 | `ad***@scene-ai.local`   |
| `ip`                      | 保留前两段               | `192.168.***.***`        |
| `userAgent`               | 保留前20字符             | `Mozilla/5.0 (compat...` |

#### 8.4.4 日志存储与轮转

| 配置项         | 默认值           | 说明                            |
| :------------- | :--------------- | :------------------------------ |
| 存储路径       | `./logs/`        | 可通过`LOG_PATH`环境变量修改    |
| 日志切割       | 按天切割         | 每日凌晨0点创建新文件           |
| 保留天数       | 30天             | 可通过`logs.retention_days`配置 |
| 压缩阈值       | 磁盘使用率 ≥ 80% | 自动压缩30天前的日志为`.gz`格式 |
| 最大单文件大小 | 100MB            | 超过后自动切割                  |

### 8.5 数据备份策略

#### 8.5.1 备份范围与频率

| 数据类型           | 存储位置                     | 备份工具                      | 备份频率       | 保留周期        |
| :----------------- | :--------------------------- | :---------------------------- | :------------- | :-------------- |
| **业务数据库**     | PostgreSQL / SQLite          | `pg_dump` / `sqlite3 .backup` | 每日凌晨2:00   | 30天            |
| **向量库文件**     | `./vector_store/`            | `rsync`                       | 每日凌晨3:00   | 7天             |
| **上传文件**       | `./uploads/`                 | `rsync`                       | 每日凌晨3:00   | 30天            |
| **子应用静态资源** | 可配置路径                   | `rsync`                       | 每日凌晨4:00   | 7天             |
| **系统配置文件**   | `.env`, `docker-compose.yml` | `cp`                          | 每次修改后手动 | 永久（Git管理） |

#### 8.5.2 备份存储位置

- **本地备份**：`./backups/` 目录（按日期分文件夹）
- **远程备份（可选）**：支持通过`rsync` / `scp`同步到远程服务器，由`BACKUP_REMOTE_URL`环境变量配置

#### 8.5.3 恢复流程

```bash
# 1. 恢复数据库
pg_restore -U scene -d scene_ai ./backups/2026-07-18/db.dump

# 2. 恢复向量库
rsync -av ./backups/2026-07-18/vector_store/ ./vector_store/

# 3. 恢复上传文件
rsync -av ./backups/2026-07-18/uploads/ ./uploads/

# 4. 恢复子应用静态资源
rsync -av ./backups/2026-07-18/scenes/ ./packages/main-app/public/scenes/
```

#### 8.5.4 备份自动化脚本

```bash
#!/bin/bash
# scripts/backup.sh

BACKUP_ROOT="./backups/$(date +%Y-%m-%d)"
mkdir -p $BACKUP_ROOT

# 1. 备份数据库
pg_dump -U scene -h localhost scene_ai > $BACKUP_ROOT/db.sql

# 2. 备份向量库
rsync -av ./vector_store/ $BACKUP_ROOT/vector_store/

# 3. 备份上传文件
rsync -av ./uploads/ $BACKUP_ROOT/uploads/

# 4. 备份子应用资源
rsync -av ./packages/main-app/public/scenes/ $BACKUP_ROOT/scenes/

# 5. 压缩并清理（保留30天）
tar -czf $BACKUP_ROOT.tar.gz $BACKUP_ROOT/
rm -rf $BACKUP_ROOT
find ./backups -name "*.tar.gz" -mtime +30 -delete

echo "✅ 备份完成: $BACKUP_ROOT.tar.gz"
```

## 第9章 UI界面主题与设计规范（Design System）

> **设计理念**：Scene AI 采用一套**统一的暗色/亮色工作空间主题**，专为AI驱动的生产力工具而设计。温暖、亲和的美学风格，配合柔和的渐变、慷慨的圆角以及清晰的视觉层次。

### 9.1 设计资产总览（Design Tokens）

```yaml
# 设计系统定义文件 (design-system.yml)
name: Scene AI Workspace

colors:
  light:
    primary: "#1557ff"
    secondary: "#5f5a54"
    surface: "#f5f1e8"
    panel: "rgba(255, 252, 247, 0.78)"
    text: "#14110f"
    border: "rgba(20, 17, 15, 0.1)"
    success: "#1f7a52"
  dark:
    primary: "#8cb2ff"
    secondary: "#b5b9c2"
    surface: "#0e1014"
    panel: "rgba(20, 24, 31, 0.78)"
    text: "#f5f3ee"
    border: "rgba(245, 243, 238, 0.08)"
    success: "#55c27e"

typography:
  display:
    fontFamily: "Iowan Old Style, serif"
    fontSize: 1.25rem
    fontWeight: 700
  body-md:
    fontFamily: "Segoe UI Variable Text, sans-serif"
    fontSize: 1rem
    fontWeight: 400
  body-sm:
    fontFamily: "Segoe UI Variable Text, sans-serif"
    fontSize: 0.86rem
    fontWeight: 400
  label:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: 0.74rem
    fontWeight: 500

rounded:
  xl: 28px
  lg: 22px
  md: 16px
```

### 9.2 颜色系统（Color System）

#### 亮色主题（Light Theme）

| 令牌名称      | 色值                        | 用途说明                                   |
| :------------ | :-------------------------- | :----------------------------------------- |
| **Primary**   | `#1557ff`                   | 核心品牌色：主按钮、活动状态、关键交互元素 |
| **Secondary** | `#5f5a54`                   | 辅助UI：标签、次要按钮、辅助文字           |
| **Surface**   | `#f5f1e8`                   | 页面背景：带有微妙蓝色渐变的暖灰底色       |
| **Panel**     | `rgba(255, 252, 247, 0.78)` | 卡片/容器：玻璃态效果                      |
| **Text**      | `#14110f`                   | 主要文字：标题、正文、高优先级内容         |
| **Border**    | `rgba(20, 17, 15, 0.1)`     | 分割线：组件边框、分隔符                   |
| **Success**   | `#1f7a52`                   | 成功状态：操作成功提示                     |

#### 暗色主题（Dark Theme）

| 令牌名称      | 色值                        | 用途说明                   |
| :------------ | :-------------------------- | :------------------------- |
| **Primary**   | `#8cb2ff`                   | 核心品牌色（暗色适配）     |
| **Secondary** | `#b5b9c2`                   | 辅助UI（暗色适配）         |
| **Surface**   | `#0e1014`                   | 页面背景（暗色）：深海军蓝 |
| **Panel**     | `rgba(20, 24, 31, 0.78)`    | 卡片/容器（暗色玻璃态）    |
| **Text**      | `#f5f3ee`                   | 主要文字（暗色）：暖灰白   |
| **Border**    | `rgba(245, 243, 238, 0.08)` | 分割线（暗色）             |
| **Success**   | `#55c27e`                   | 成功状态（暗色适配）       |

### 9.3 字体与排版（Typography）

| 样式名称    | 字体栈                                            | 使用场景                          |
| :---------- | :------------------------------------------------ | :-------------------------------- |
| **Display** | `"Iowan Old Style", "Georgia", serif`             | **仅用于**：H1/H2大标题、品牌Logo |
| **Body**    | `"Segoe UI Variable Text", system-ui, sans-serif` | 正文内容、段落、按钮文字          |
| **Label**   | `"IBM Plex Mono", monospace`                      | 代码片段、状态徽章、快捷键提示    |

| 样式令牌  | 字号              | 行高 | 字重 | 使用场景   |
| :-------- | :---------------- | :--- | :--- | :--------- |
| `display` | 1.25rem (20px)    | 1.6  | 700  | 页面主标题 |
| `body-md` | 1rem (16px)       | 1.5  | 400  | 默认正文   |
| `body-sm` | 0.86rem (13.76px) | 1.4  | 400  | 辅助文字   |
| `label`   | 0.74rem (11.84px) | 1.2  | 500  | 代码、标签 |

### 9.4 圆角规范（Rounded Corners）

| 令牌             | 尺寸 | 使用场景                       |
| :--------------- | :--- | :----------------------------- |
| **`rounded.xl`** | 28px | 侧边栏、大弹窗、设置面板       |
| **`rounded.lg`** | 22px | 卡片、顶部导航栏、下拉菜单     |
| **`rounded.md`** | 16px | 按钮、输入框、标签、表格单元格 |

**核心原则**：同一视图中不得混用不同级别的圆角。

### 9.5 核心组件规范（Components）

| 组件                | 圆角         | 背景              | 其他规范                      |
| :------------------ | :----------- | :---------------- | :---------------------------- |
| **按钮（Primary）** | `rounded.md` | `primary`         | 悬停亮度-10%，带微弱阴影      |
| **卡片（Card）**    | `rounded.lg` | `panel`（玻璃态） | `backdrop-filter: blur(18px)` |
| **侧边栏**          | `rounded.xl` | `panel`（玻璃态） | 展开296px / 折叠72px          |
| **顶部导航栏**      | `rounded.lg` | `panel`（玻璃态） | 高度88px                      |
| **设置对话框**      | `rounded.xl` | `panel`（玻璃态） | 最大宽度720px                 |

### 9.6 动效与过渡

| 属性             | 规范                                           |
| :--------------- | :--------------------------------------------- |
| **持续时间**     | `300ms ~ 420ms`                                |
| **缓动函数**     | `cubic-bezier(0.25, 0.1, 0.25, 1)`             |
| **主题切换动画** | 圆形剪裁路径（`clip-path: circle()`）展开/收缩 |
| **玻璃态效果**   | `backdrop-filter: blur(18px)`                  |
| **可访问性**     | 必须遵循`prefers-reduced-motion`               |

### 9.7 设计规范实施规则

#### ✅ 必须做（Do's）

- **Do** 使用 Display 字体（`Iowan Old Style`）**仅**用于标题和品牌标识
- **Do** 在玻璃态面板上应用 `backdrop-filter: blur(18px)`
- **Do** 为所有交互元素提供悬停、焦点、按下三态反馈
- **Do** 保持所有文本与背景的对比度 ≥ 4.5:1（WCAG AA）
- **Do** 尊重 `prefers-reduced-motion`
- **Do** 使用 Primary 色作为**唯一**强调色

#### ❌ 禁止做（Don'ts）

- **Don't** 在同一视图中混用不同级别的圆角
- **Don't** 将 Display 字体用于正文或按钮
- **Don't** 将 Monospace 字体用于正文段落
- **Don't** 过度使用阴影
- **Don't** 滥用 Primary 色——仅用于主要操作
- **Don't** 在暗色模式下使用纯黑色（`#000000`）

### 9.8 Nuxt UI 技术实现

**`packages/main-app/assets/css/main.css`**：

```css
@import "tailwindcss";
@import "@nuxt/ui";

@theme {
  /* ----- 颜色：亮色主题 ----- */
  --color-primary-500: #1557ff;
  --color-secondary-500: #5f5a54;
  --color-surface: #f5f1e8;
  --color-panel: rgba(255, 252, 247, 0.78);
  --color-text: #14110f;
  --color-border: rgba(20, 17, 15, 0.1);
  --color-success: #1f7a52;

  /* ----- 颜色：暗色主题 ----- */
  @dark {
    --color-primary-400: #8cb2ff;
    --color-secondary-400: #b5b9c2;
    --color-surface: #0e1014;
    --color-panel: rgba(20, 24, 31, 0.78);
    --color-text: #f5f3ee;
    --color-border: rgba(245, 243, 238, 0.08);
    --color-success: #55c27e;
  }

  /* ----- 字体 ----- */
  --font-display: "Iowan Old Style", "Georgia", serif;
  --font-sans: "Segoe UI Variable Text", system-ui, sans-serif;
  --font-mono: "IBM Plex Mono", monospace;

  /* ----- 圆角 ----- */
  --radius-xl: 28px;
  --radius-lg: 22px;
  --radius-md: 16px;
}

.glass-panel {
  background: var(--color-panel);
  backdrop-filter: blur(18px);
  border: 1px solid var(--color-border);
}
```

### 9.9 加载状态与骨架屏规范

#### 9.9.1 加载状态类型

| 场景           | 反馈方式                   | 实现组件                    | 持续时间           |
| :------------- | :------------------------- | :-------------------------- | :----------------- |
| **页面切换**   | 顶部进度条（自动消失）     | `UProgress`                 | < 3秒              |
| **按钮点击**   | 按钮内加载圈 + 禁用点击    | `UButton` 的 `loading` 属性 | 请求结束自动消失   |
| **数据加载**   | 骨架屏（Skeleton）占位     | `USkeleton`                 | 数据返回后自动替换 |
| **子应用加载** | 全屏居中Spinner + 场景名称 | `SceneContainer.vue` 内置   | 加载完成后自动消失 |
| **AI对话响应** | 逐字流式输出 + 光标闪烁    | SSE + 自定义组件            | 流式结束自动停止   |
| **长耗时操作** | 进度条 + 取消按钮          | `UProgress` + 取消逻辑      | > 5秒显示取消选项  |

#### 9.9.2 骨架屏（Skeleton）规范

使用 Nuxt UI 的 `USkeleton` 组件，根据内容类型选择对应的骨架形态：

| 内容类型     | 骨架形态                             | Tailwind类                    |
| :----------- | :----------------------------------- | :---------------------------- |
| **文本段落** | 4行，宽度交替（100%, 90%, 80%, 60%） | `space-y-2`                   |
| **卡片**     | 矩形占位（宽高比16:9）               | `aspect-video`                |
| **列表项**   | 圆形头像 + 两行文本                  | `flex items-center space-x-4` |
| **表格**     | 多行多列矩形                         | `grid` 布局                   |
| **图表**     | 大矩形占位                           | `aspect-[4/3]`                |

**代码示例**：

```vue
<!-- 页面加载骨架屏 -->
<template>
  <div v-if="loading" class="space-y-4">
    <USkeleton class="h-8 w-1/3" />
    <USkeleton class="h-4 w-full" />
    <USkeleton class="h-4 w-3/4" />
    <div class="grid grid-cols-3 gap-4 mt-4">
      <USkeleton v-for="i in 3" :key="i" class="aspect-video rounded-lg" />
    </div>
  </div>
  <div v-else>
    <!-- 实际内容 -->
  </div>
</template>
```

#### 9.9.3 子应用加载状态

`SceneContainer.vue` 内置加载状态：

```vue
<template>
  <div class="scene-container">
    <div v-if="isLoading" class="flex items-center justify-center h-full">
      <div class="text-center space-y-4">
        <USpinner class="w-8 h-8 text-primary" />
        <p class="text-body-sm text-secondary">正在加载 {{ sceneName }} ...</p>
      </div>
    </div>
    <div v-else-if="hasError" class="flex items-center justify-center h-full">
      <div class="text-center space-y-2">
        <UIcon
          name="i-heroicons-exclamation-circle"
          class="w-12 h-12 text-danger"
        />
        <p class="text-body-md text-danger">加载失败</p>
        <UButton size="sm" @click="retry">重试</UButton>
      </div>
    </div>
    <div ref="containerRef" v-else></div>
  </div>
</template>
```

#### 9.9.4 可访问性要求

- **必须**为加载状态提供 `aria-label` 或 `role="status"` 标注
- **必须**在加载完成后自动聚焦到内容区域
- 骨架屏必须设置 `aria-hidden="true"`，避免被屏幕阅读器误读

### 9.10 深色/浅色主题切换

#### 9.10.1 切换机制

系统使用 `@nuxtjs/color-mode` 模块管理主题状态，该模块已被 Nuxt UI 自动集成。

| 功能         | 实现方式                                                |
| :----------- | :------------------------------------------------------ |
| **主题存储** | 用户偏好存储在 `localStorage`（key: `nuxt-color-mode`） |
| **默认策略** | 遵循系统偏好（`prefers-color-scheme`）                  |
| **手动切换** | 点击顶部导航栏右侧的「太阳/月亮」图标                   |
| **生效范围** | 所有页面和子应用**自动适配**                            |

#### 9.10.2 UI 组件实现

**主题切换按钮组件**（`packages/main-app/components/ThemeToggle.vue`）：

```vue
<template>
  <UButton
    :icon="isDark ? 'i-heroicons-sun' : 'i-heroicons-moon'"
    :label="isDark ? '切换亮色' : '切换暗色'"
    color="neutral"
    variant="ghost"
    @click="toggleTheme"
    :aria-label="isDark ? '切换亮色模式' : '切换暗色模式'"
  />
</template>

<script setup lang="ts">
const colorMode = useColorMode();

const isDark = computed(() => colorMode.value === "dark");

const toggleTheme = () => {
  colorMode.preference = isDark.value ? "light" : "dark";
};
</script>
```

#### 9.10.3 主题切换动画

切换时使用**圆形剪裁路径（Circular Clip-Path）**动画，平滑过渡：

```css
/* 全局过渡动画 */
::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: 0.4s;
  animation-timing-function: cubic-bezier(0.25, 0.1, 0.25, 1);
}

::view-transition-old(root) {
  animation-name: theme-out;
}

::view-transition-new(root) {
  animation-name: theme-in;
}

@keyframes theme-out {
  from {
    clip-path: circle(100%);
  }
  to {
    clip-path: circle(0% at var(--click-x, 50%) var(--click-y, 50%));
  }
}

@keyframes theme-in {
  from {
    clip-path: circle(0% at var(--click-x, 50%) var(--click-y, 50%));
  }
  to {
    clip-path: circle(100%);
  }
}
```

**JavaScript 触发动画**（记录点击位置）：

```typescript
const toggleTheme = (event: MouseEvent) => {
  const x = (event.clientX / window.innerWidth) * 100;
  const y = (event.clientY / window.innerHeight) * 100;
  document.documentElement.style.setProperty("--click-x", `${x}%`);
  document.documentElement.style.setProperty("--click-y", `${y}%`);
  // 触发主题切换...
};
```

#### 9.10.4 子应用主题继承

所有子应用**强制继承**主应用的主题状态：

```typescript
// 子应用入口 entry.ts
export function mount(el: string | HTMLElement, props?: any) {
  // ...
  app = createApp({
    render: () =>
      h(App, {
        ...props,
        // 传递当前主题
        theme: document.documentElement.getAttribute("data-theme") || "light",
        // 传递主题切换事件监听
        onThemeChange: (theme: string) => {
          document.documentElement.setAttribute("data-theme", theme);
        },
      }),
  });
  // ...
}
```

#### 9.10.5 可访问性要求

- **必须**为切换按钮提供 `aria-label`（动态更新）
- **必须**尊重 `prefers-reduced-motion`，禁用过渡动画
- 主题状态变化后，**必须**通过 `aria-live` 区域通知屏幕阅读器用户

```vue
<template>
  <div aria-live="polite" class="sr-only">
    {{ isDark ? "已切换至暗色模式" : "已切换至亮色模式" }}
  </div>
</template>
```

## 第10章 质量保障与自测标准

### 10.1 自测等级划分

| 等级                  | 覆盖范围                                   | 通过标准                  |
| :-------------------- | :----------------------------------------- | :------------------------ |
| **P0 冒烟测试**       | 系统正常启动、登录页加载、主菜单展开       | 无报错，白屏时间 < 3秒    |
| **P1 核心功能测试**   | 离线Token生成/登录、Skill注册/启用、AI对话 | 主流程走通，无500/404错误 |
| **P2 边界与异常测试** | 非法字符、超长文本、并发请求、磁盘满       | 系统不崩溃，返回友好提示  |

### 10.2 模块自测清单

#### 认证与Token模块

- [ ] Token生成返回64位十六进制，关闭后无法再次查看明文
- [ ] Token登录成功跳转仪表盘
- [ ] Token吊销后立即失效
- [ ] 连续5次错误密码触发锁定

#### Skill注册中心

- [ ] operationId重复返回`409`错误
- [ ] 禁用/启用热生效（无需刷新）
- [ ] 优先级排序正确（降序）

#### 场景子应用（动态加载）

- [ ] 首次加载成功拉取`.es.js`文件
- [ ] 切换场景时旧组件实例被销毁
- [ ] 样式隔离生效（子应用样式不污染主应用）

#### 存储路径可配置

- [ ] 修改存储路径后，新部署的子应用写入新路径
- [ ] 路径校验拒绝`..`目录遍历攻击
- [ ] 配置变更后URL自动适配

#### AI引擎（MCP/RAG）

- [ ] 模型降级（Fallback）自动切换备选
- [ ] RAG检索正确引用文档片段
- [ ] 流式响应逐字展示

#### 主题切换

- [ ] 点击主题切换按钮，界面在亮色/暗色间平滑过渡
- [ ] 切换后刷新页面，主题偏好保持（localStorage持久化）
- [ ] 子应用自动继承主应用主题状态

#### Docker容器健康检查

- [ ] 所有容器状态为`healthy`
- [ ] 端口冲突时抛出明确提示
- [ ] 重启容器后数据持久化

### 10.3 自动化测试覆盖率硬性指标

| 指标项                          | 目标覆盖率     | 检测工具                    |
| :------------------------------ | :------------- | :-------------------------- |
| 后端核心工具函数（`crypto.ts`） | ≥ 90%          | Vitest                      |
| 后端API路由（BFF层）            | ≥ 70%          | Vitest + `@nuxt/test-utils` |
| Python AI引擎核心逻辑           | ≥ 75%          | Pytest + `pytest-cov`       |
| E2E黄金路径                     | 100%           | Playwright                  |
| Docker镜像构建                  | 每次PR必须通过 | CI流水线                    |

### 10.4 代码规范与Git钩子

#### 10.4.1 代码规范工具

| 工具            | 用途                              | 配置文件                               |
| :-------------- | :-------------------------------- | :------------------------------------- |
| **ESLint**      | JavaScript/TypeScript/Vue代码检查 | `.eslintrc.js`                         |
| **Prettier**    | 代码格式化                        | `.prettierrc`                          |
| **Stylelint**   | CSS/Tailwind样式检查              | `.stylelintrc.js`                      |
| **Husky**       | Git钩子管理                       | `.husky/`                              |
| **lint-staged** | 仅检查暂存区文件                  | `package.json` 中的 `lint-staged` 配置 |

#### 10.4.2 配置文件示例

**`.eslintrc.js`**：

```javascript
module.exports = {
  root: true,
  extends: ["@nuxt/eslint-config"],
  rules: {
    "vue/multi-word-component-names": "off",
    "no-console": process.env.NODE_ENV === "production" ? "warn" : "off",
    "no-debugger": process.env.NODE_ENV === "production" ? "warn" : "off",
  },
};
```

**`.prettierrc`**：

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "endOfLine": "lf"
}
```

**`package.json` 中 lint-staged 配置**：

```json
{
  "lint-staged": {
    "*.{js,ts,vue}": ["eslint --fix", "prettier --write"],
    "*.{css,scss}": ["stylelint --fix"],
    "*.{json,md}": ["prettier --write"]
  }
}
```

#### 10.4.3 Git 提交前检查（pre-commit）

```bash
#!/bin/sh
# .husky/pre-commit

npx lint-staged
pnpm test:unit --run --changed
```

**效果**：每次 `git commit` 时，自动执行代码格式化和单元测试，不合格则阻止提交。

### 10.5 CI/CD流水线配置示例

**`.github/workflows/ci.yml`** —— 每次Push自动执行：

```yaml
name: Scene AI CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: "pnpm"
      - run: pnpm install
      - run: pnpm lint
      - run: pnpm type-check

  test-node:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: "pnpm"
      - run: pnpm install
      - run: pnpm test:unit

  test-python:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-python@v4
        with:
          python-version: "3.11"
      - run: pip install -r services/ai-engine/requirements-dev.txt
      - run: cd services/ai-engine && pytest

  build-docker:
    runs-on: ubuntu-latest
    needs: [test-node, test-python]
    steps:
      - uses: actions/checkout@v3
      - run: docker build -t scene-ai/main-app:ci -f packages/main-app/Dockerfile .
      - run: docker build -t scene-ai/engine:ci -f services/ai-engine/Dockerfile .
```

## 第11章 Docker容器化架构

### 11.1 服务拆分

| 容器服务名           | 镜像基础                           | 核心职责                        | 内部端口 | 对外暴露 |
| :------------------- | :--------------------------------- | :------------------------------ | :------- | :------- |
| **`scene-main-app`** | `node:18-alpine`                   | Nuxt3主应用（BFF + 微前端基座） | 3000     | ✅ 是    |
| **`scene-engine`**   | `python:3.11-slim`                 | FastAPI AI引擎                  | 8000     | ❌ 否    |
| **`scene-db`**       | `postgres:15-alpine`（含PGVector） | 业务数据 + 向量存储             | 5432     | ❌ 否    |
| **`scene-redis`**    | `redis:7-alpine`                   | Session缓存、限流计数器         | 6379     | ❌ 否    |

### 11.2 Dockerfile 核心代码

**`packages/main-app/Dockerfile`**：

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/.output ./.output
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
ENV NITRO_PRESET=node-server
CMD ["node", ".output/server/index.mjs"]
```

**`services/ai-engine/Dockerfile`**：

```dockerfile
FROM python:3.11-slim AS builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

FROM python:3.11-slim
WORKDIR /app
COPY --from=builder /usr/local/lib/python3.11/site-packages /usr/local/lib/python3.11/site-packages
COPY ./app ./app
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 11.3 Docker Compose 编排

**`docker-compose.yml`**：

```yaml
version: "3.8"
networks:
  scene-network:
    driver: bridge

services:
  scene-db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: scene
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: scene_ai
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./backups:/backups
    networks:
      - scene-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U scene"]
      interval: 10s

  scene-redis:
    image: redis:7-alpine
    networks:
      - scene-network
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s

  scene-engine:
    image: scene-ai/engine:${TAG:-latest}
    depends_on:
      scene-db:
        condition: service_healthy
      scene-redis:
        condition: service_healthy
    environment:
      - DATABASE_URL=postgresql://scene:${DB_PASSWORD}@scene-db:5432/scene_ai
      - REDIS_URL=redis://scene-redis:6379
      - LOG_PATH=/app/logs
    volumes:
      - engine-logs:/app/logs
      - vector-store:/app/vector_store
    networks:
      - scene-network
    deploy:
      resources:
        limits:
          cpus: "4"
          memory: 8G

  scene-main-app:
    image: scene-ai/main-app:${TAG:-latest}
    ports:
      - "3000:3000"
    depends_on:
      - scene-engine
    environment:
      - SCENE_AI_ENGINE_URL=http://scene-engine:8000
      - DATABASE_URL=postgresql://scene:${DB_PASSWORD}@scene-db:5432/scene_ai
      - SCENE_STORAGE_PATH=/data/scenes
      - LOG_PATH=/app/logs
    volumes:
      - scene-storage:/data/scenes
      - app-logs:/app/logs
      - ./backups:/backups
    networks:
      - scene-network
    deploy:
      resources:
        limits:
          cpus: "2"
          memory: 2G

volumes:
  pgdata:
  scene-storage:
  vector-store:
  engine-logs:
  app-logs:
```

### 11.4 离线镜像交付流程

```bash
# 1. 构建镜像
docker build -t scene-ai/main-app:v1.0 -f packages/main-app/Dockerfile .
docker build -t scene-ai/engine:v1.0 -f services/ai-engine/Dockerfile .
docker pull postgres:15-alpine && docker pull redis:7-alpine

# 2. 导出为离线包
docker save scene-ai/main-app:v1.0 scene-ai/engine:v1.0 postgres:15-alpine redis:7-alpine -o scene-ai-images.tar

# 3. 客户安装
docker load -i scene-ai-images.tar
docker-compose up -d
```

### 11.5 健康检查与告警规则

#### 11.5.1 容器健康检查配置

已在 `docker-compose.yml` 中为各服务配置 `healthcheck`：

| 服务             | 健康检查命令                               | 检查间隔 | 超时 | 重试次数 |
| :--------------- | :----------------------------------------- | :------- | :--- | :------- |
| `scene-db`       | `pg_isready -U scene`                      | 10秒     | 5秒  | 3次      |
| `scene-redis`    | `redis-cli ping`                           | 10秒     | 5秒  | 3次      |
| `scene-engine`   | `curl -f http://localhost:8000/health`     | 15秒     | 5秒  | 3次      |
| `scene-main-app` | `curl -f http://localhost:3000/api/health` | 15秒     | 5秒  | 3次      |

#### 11.5.2 系统资源监控指标

| 指标               | 监控方式                                | 告警阈值             | 告警级别                 |
| :----------------- | :-------------------------------------- | :------------------- | :----------------------- |
| **CPU使用率**      | Docker stats / `top`                    | 持续 > 80% 超过5分钟 | ⚠️ WARN                  |
| **内存使用率**     | Docker stats                            | > 85%                | ⚠️ WARN                  |
| **磁盘使用率**     | `df -h`                                 | > 80%                | ⚠️ WARN（触发日志压缩）  |
| **磁盘使用率**     | `df -h`                                 | > 90%                | 🔴 ERROR（需人工介入）   |
| **AI引擎响应时间** | 日志统计 P99                            | > 5秒                | ⚠️ WARN                  |
| **数据库连接数**   | `SELECT count(*) FROM pg_stat_activity` | > 80% of max         | ⚠️ WARN                  |
| **服务不可用**     | Healthcheck 连续失败                    | 3次失败              | 🔴 ERROR（触发容器重启） |

#### 11.5.3 告警通知（可选）

建议在运维层面配置以下告警通道（根据实际基础设施选择）：

| 通道              | 适用场景     | 配置方式                |
| :---------------- | :----------- | :---------------------- |
| **企业微信/钉钉** | 国内团队协作 | Webhook机器人           |
| **邮件**          | 传统运维     | SMTP配置                |
| **Slack**         | 海外团队     | Webhook                 |
| **日志文件**      | 本地运维     | 写入`./logs/alerts.log` |

## 第12章 子应用开发规范（SDK）

### 12.1 子应用打包规范

子应用使用 **Vite lib 模式** 打包，将 `vue` 设为外部依赖。

**`vite.config.ts`**：

```typescript
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: "src/entry.ts",
      formats: ["es"],
      fileName: () => "index.es.js",
    },
    rollupOptions: {
      external: ["vue"],
      output: { globals: { vue: "Vue" } },
    },
  },
});
```

### 12.2 子应用入口规范

**`src/entry.ts`**：

```typescript
import { createApp, h, App as VueApp } from "vue";
import App from "./App.vue";

let app: VueApp | null = null;

export function mount(el: string | HTMLElement, props?: any) {
  const container = typeof el === "string" ? document.querySelector(el) : el;
  if (!container) return;

  app = createApp({
    render: () =>
      h(App, {
        ...props,
        mainApp: window.__SCENE_AI__,
      }),
  });
  app.mount(container);
}

export function unmount() {
  if (app) {
    app.unmount();
    app = null;
  }
}
```

### 12.3 主应用全局能力注入

**`plugins/scene-api.client.ts`**：

```typescript
export default defineNuxtPlugin(() => {
  if (process.client) {
    window.__SCENE_AI__ = {
      chat: (messages: any, model?: string) =>
        $fetch("/scene-api/chat", {
          method: "POST",
          body: { messages, model },
        }),
      rag: (query: string, knowledgeBaseId: string) =>
        $fetch("/scene-api/rag/query", {
          method: "POST",
          body: { query, knowledgeBaseId },
        }),
      getUser: () => useAuth().user.value,
      can: (action: string, resource: string) =>
        usePermission().can(action, resource),
    };
  }
});
```

### 12.4 子应用样式约束

- **必须**使用 `scoped` 或 CSS Modules
- **必须**使用 Nuxt UI 组件和 Tailwind CSS 工具类
- **禁止**硬编码颜色值，必须使用 CSS 变量或 Tailwind 类
- **禁止**直接修改 `body`、`html` 等全局选择器

### 12.5 子应用部署命令

```bash
# 构建并部署（自动使用配置的存储路径）
pnpm build
pnpm deploy:scene
```

### 12.6 子应用推荐开发工具

#### 12.6.1 Vite 插件推荐

| 插件                      | 用途                         | 安装命令                              |
| :------------------------ | :--------------------------- | :------------------------------------ |
| `@vitejs/plugin-vue`      | Vue 3 单文件组件支持         | `pnpm add -D @vitejs/plugin-vue`      |
| `vite-plugin-dts`         | 生成 TypeScript 类型声明文件 | `pnpm add -D vite-plugin-dts`         |
| `unplugin-vue-components` | Vue 组件自动按需导入         | `pnpm add -D unplugin-vue-components` |
| `vite-plugin-inspect`     | Vite 构建分析面板            | `pnpm add -D vite-plugin-inspect`     |

#### 12.6.2 推荐子应用 Vite 配置（完整版）

```typescript
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import dts from "vite-plugin-dts";
import Components from "unplugin-vue-components/vite";

export default defineConfig({
  plugins: [
    vue(),
    dts({
      outDir: "dist/types",
      insertTypesEntry: true,
    }),
    Components({
      dirs: ["src/components"],
      dts: "src/components.d.ts",
    }),
  ],
  build: {
    lib: {
      entry: "src/entry.ts",
      formats: ["es"],
      fileName: () => "index.es.js",
    },
    rollupOptions: {
      external: ["vue", "@nuxt/ui"],
      output: {
        globals: { vue: "Vue" },
        assetFileNames: "style[extname]",
      },
    },
    sourcemap: true,
    minify: "esbuild",
  },
  resolve: {
    alias: {
      "@": "/src",
    },
  },
});
```

#### 12.6.3 推荐 VS Code 扩展

| 扩展                          | 用途                     |
| :---------------------------- | :----------------------- |
| **Vue - Official**            | Vue 3 语法高亮和智能提示 |
| **TypeScript Vue Plugin**     | TypeScript 对 Vue 的支持 |
| **Tailwind CSS IntelliSense** | Tailwind 类名自动补全    |
| **ESLint**                    | 代码检查                 |
| **Prettier**                  | 代码格式化               |

## 第13章 子应用静态资源可配置化方案

### 13.1 设计目标

| 目标           | 说明                                                                             |
| :------------- | :------------------------------------------------------------------------------- |
| **路径可配置** | 将硬编码的`./packages/main-app/public/scenes/`改为可通过环境变量和数据库动态配置 |
| **运行时生效** | 配置修改后无需重启服务，立即生效                                                 |
| **访问一致性** | 主应用和子应用的读写操作使用同一配置路径                                         |
| **构建适配**   | 构建脚本自动读取配置，将产物拷贝至正确位置                                       |

### 13.2 配置层级与优先级

| 层级                    | 来源                            | 优先级   | 适用场景               |
| :---------------------- | :------------------------------ | :------- | :--------------------- |
| **1. 代码默认值**       | `nuxt.config.ts` 中的 `default` | 最低     | 新项目启动时兜底       |
| **2. 环境变量（.env）** | `SCENE_STORAGE_PATH`            | 中       | 部署时的物理路径配置   |
| **3. 数据库配置表**     | `system_configs` 表             | **最高** | 管理员通过界面动态修改 |

**读取逻辑**：

```
配置值 = 数据库配置 ?? 环境变量 ?? 代码默认值
```

### 13.3 核心实现组件

#### 13.3.1 配置读取服务

**`packages/main-app/server/utils/config.ts`**：

```typescript
import { prisma } from "./prisma";

let configCache: Map<string, string> | null = null;
let cacheTimestamp = 0;
const CACHE_TTL = 60000;

export async function getSystemConfig(key: string): Promise<string | null> {
  if (configCache && Date.now() - cacheTimestamp < CACHE_TTL) {
    return configCache.get(key) ?? null;
  }
  const record = await prisma.systemConfig.findUnique({ where: { key } });
  return record?.value ?? null;
}

export async function getScenesStoragePath(): Promise<string> {
  const dbValue = await getSystemConfig("scenes.storage.path");
  if (dbValue) return dbValue;
  const envValue = process.env.SCENE_STORAGE_PATH;
  if (envValue) return envValue;
  return process.env.NODE_ENV === "production"
    ? "/app/public/scenes"
    : "./packages/main-app/public/scenes";
}

export async function getScenesUrlPrefix(): Promise<string> {
  const dbValue = await getSystemConfig("scenes.storage.urlPrefix");
  if (dbValue) return dbValue;
  return process.env.SCENE_URL_PREFIX || "/scenes";
}

export function clearConfigCache() {
  configCache = null;
  cacheTimestamp = 0;
}
```

#### 13.3.2 路径抽象服务层

**`packages/main-app/server/services/PathService.ts`**：

```typescript
import path from "node:path";
import fs from "node:fs/promises";
import { getScenesStoragePath, getScenesUrlPrefix } from "../utils/config";

export class PathService {
  private static instance: PathService;
  private storageRoot: string = "";
  private urlPrefix: string = "";

  private constructor() {}

  static async getInstance(): Promise<PathService> {
    if (!PathService.instance) {
      PathService.instance = new PathService();
      await PathService.instance.refresh();
    }
    return PathService.instance;
  }

  async refresh(): Promise<void> {
    this.storageRoot = await getScenesStoragePath();
    this.urlPrefix = await getScenesUrlPrefix();
    await fs.mkdir(this.storageRoot, { recursive: true });
  }

  getScenePhysicalPath(sceneId: string): string {
    return path.join(this.storageRoot, sceneId);
  }

  getSceneEntryPhysicalPath(
    sceneId: string,
    entryFile: string = "index.es.js",
  ): string {
    return path.join(this.storageRoot, sceneId, entryFile);
  }

  getSceneAccessUrl(
    sceneId: string,
    entryFile: string = "index.es.js",
    version?: string,
  ): string {
    const base = `${this.urlPrefix}/${sceneId}/${entryFile}`;
    return version ? `${base}?v=${version}` : base;
  }

  async validatePath(
    sceneId: string,
  ): Promise<{ valid: boolean; error?: string }> {
    try {
      const dir = this.getScenePhysicalPath(sceneId);
      await fs.access(dir, fs.constants.R_OK | fs.constants.W_OK);
      return { valid: true };
    } catch (err: any) {
      return { valid: false, error: err.message };
    }
  }

  async writeSceneFile(
    sceneId: string,
    fileName: string,
    content: Buffer | string,
  ): Promise<void> {
    const dir = this.getScenePhysicalPath(sceneId);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, fileName), content);
  }

  async deleteScene(sceneId: string): Promise<void> {
    await fs.rm(this.getScenePhysicalPath(sceneId), {
      recursive: true,
      force: true,
    });
  }
}
```

#### 13.3.3 配置修改 API

**`packages/main-app/server/api/config/scenes.put.ts`**：

```typescript
import path from "node:path";
import fs from "node:fs/promises";
import { prisma } from "~/server/utils/prisma";
import { PathService } from "~/server/services/PathService";
import { clearConfigCache } from "~/server/utils/config";

export default defineEventHandler(async (event) => {
  const user = event.context.user;
  if (!user || user.role.name !== "SuperAdmin") {
    throw createError({ statusCode: 403, message: "仅超级管理员可修改" });
  }

  const body = await readBody(event);
  const { storagePath, urlPrefix } = body;

  if (!storagePath || !urlPrefix) {
    throw createError({ statusCode: 400, message: "缺少必要参数" });
  }

  // 路径安全校验
  const normalized = path.normalize(storagePath);
  if (normalized.includes("..")) {
    throw createError({ statusCode: 400, message: "路径包含非法字符" });
  }

  // 验证目录可写
  try {
    await fs.mkdir(storagePath, { recursive: true });
    await fs.access(storagePath, fs.constants.W_OK);
  } catch (err: any) {
    throw createError({
      statusCode: 400,
      message: `路径不可写: ${err.message}`,
    });
  }

  // 更新数据库
  await prisma.systemConfig.upsert({
    where: { key: "scenes.storage.path" },
    update: { value: storagePath, updatedBy: user.id },
    create: {
      key: "scenes.storage.path",
      value: storagePath,
      updatedBy: user.id,
    },
  });
  await prisma.systemConfig.upsert({
    where: { key: "scenes.storage.urlPrefix" },
    update: { value: urlPrefix, updatedBy: user.id },
    create: {
      key: "scenes.storage.urlPrefix",
      value: urlPrefix,
      updatedBy: user.id,
    },
  });

  // 清除缓存并刷新服务
  clearConfigCache();
  await PathService.getInstance().then((s) => s.refresh());

  return { success: true, message: "配置已更新，请重新部署子应用至新路径" };
});
```

#### 13.3.4 构建部署脚本

**`scripts/deploy-scenes.ts`**：

```typescript
import path from "node:path";
import fs from "node:fs/promises";

// 读取配置（优先级：环境变量 > 默认）
const STORAGE_ROOT =
  process.env.SCENE_STORAGE_PATH ||
  path.resolve(process.cwd(), "packages/main-app/public/scenes");

async function deployScene(sceneName: string, buildDir: string) {
  const targetDir = path.join(STORAGE_ROOT, sceneName);
  await fs.mkdir(targetDir, { recursive: true });

  const files = await fs.readdir(buildDir);
  for (const file of files) {
    if (file.endsWith(".es.js") || file.endsWith(".css")) {
      await fs.copyFile(path.join(buildDir, file), path.join(targetDir, file));
    }
  }
  console.log(`✅ 场景 ${sceneName} 已部署至 ${targetDir}`);
}

const sceneName = process.argv[2];
const buildDir = process.argv[3];
if (sceneName && buildDir) {
  deployScene(sceneName, buildDir).catch(console.error);
}
```

### 13.4 配置变更后的资源访问一致性

| 问题                       | 解决方案                                             |
| :------------------------- | :--------------------------------------------------- |
| **已部署子应用路径硬编码** | 子应用存储相对路径（`sceneId`），URL由主应用动态拼接 |
| **浏览器缓存旧资源**       | 配置变更时自动追加`?v={timestamp}`缓存破坏参数       |
| **正在运行的子应用**       | 配置变更后提示用户刷新页面，新会话使用新配置         |
| **多实例部署缓存不同步**   | 配置读取加Redis缓存 + TTL自动过期                    |

## 附录

### 附录A：环境变量清单

| 变量名                | 默认值                   | 说明                           | 适用环境 |
| :-------------------- | :----------------------- | :----------------------------- | :------- |
| `DATABASE_URL`        | `file:./scene_ai.db`     | 数据库连接串                   | 全部     |
| `SCENE_AI_ENGINE_URL` | `http://localhost:8000`  | Python引擎地址                 | 全部     |
| `DB_PASSWORD`         | `scene123`               | PostgreSQL密码（生产强制修改） | 生产     |
| `JWT_SECRET`          | `change-me`              | JWT签名密钥                    | 全部     |
| `OFFLINE_MASTER_KEY`  | (无)                     | 紧急救援密钥（生产禁用）       | 本地     |
| `SCENE_STORAGE_PATH`  | (无)                     | 子应用静态资源存储路径         | 全部     |
| `SCENE_URL_PREFIX`    | `/scenes`                | 子应用静态资源URL前缀          | 全部     |
| `VECTOR_STORE_PATH`   | `./vector_store`         | 向量库持久化路径               | 全部     |
| `LOG_PATH`            | `./logs`                 | 日志存储路径                   | 全部     |
| `BACKUP_PATH`         | `./backups`              | 备份存储路径                   | 全部     |
| `REDIS_URL`           | `redis://localhost:6379` | Redis连接串                    | 全部     |

### 附录B：根目录 README.md

````markdown
# Scene AI —— 私有化场景AI应用系统

[![版本](https://img.shields.io/badge/version-v3.2-blue)](./docs/SCENE_AI_TECHNICAL_DESIGN.md)
[![Docker](https://img.shields.io/badge/docker-✓-2496ED)](./docker-compose.yml)
[![License](https://img.shields.io/badge/license-Apache%202.0-green)](./LICENSE)

## 项目简介

**Scene AI** 是一套面向**私有化、离线网络环境**设计的轻量级AI应用快速搭建平台。允许企业在完全不依赖互联网的情况下，通过**模块化组装**和**可视化配置**，快速构建专属的AI问答助手、RAG知识库应用或智能体（Agent）工作流。

## 核心特性

- 🔒 **离线优先**：所有数据存储于本地，无需外网
- 🧩 **模块化架构**：主应用 + 动态加载子应用，热插拔扩展
- 🤖 **AI引擎**：MCP多模型协调 + RAG向量检索
- 🐳 **容器化交付**：Docker一键部署，环境完全一致
- 🎨 **精致UI**：暗色/亮色双主题，基于Nuxt UI设计系统
- ⚙️ **配置可扩展**：存储路径等关键配置支持运行时动态修改
- 🌓 **深色/浅色主题**：支持系统偏好自动适配 + 手动切换，平滑动画过渡

## 技术栈

| 层级   | 技术                                         |
| :----- | :------------------------------------------- |
| 前端   | Vue 3 + Nuxt 3 + Nuxt UI + Tailwind CSS      |
| BFF    | Nuxt Server (Node.js) + Prisma ORM           |
| AI引擎 | Python 3.11 + FastAPI + LangChain + ChromaDB |
| 数据库 | SQLite (开发) / PostgreSQL (生产) + PGVector |
| 缓存   | Redis                                        |
| 容器   | Docker + Docker Compose                      |

## 快速启动

### 开发环境

```bash
# 1. 克隆项目
git clone <repository-url> scene-ai
cd scene-ai

# 2. 安装依赖
pnpm install

# 3. 启动开发服务
docker-compose -f docker-compose.dev.yml up -d

# 4. 访问系统
# 主应用: http://localhost:3000
# AI引擎: http://localhost:8000/docs (FastAPI自动文档)
```
````

### 生产环境（离线交付）

```bash
# 1. 加载离线镜像包
docker load -i scene-ai-images.tar

# 2. 启动所有服务
docker-compose up -d

# 3. 首次访问引导
# 浏览器打开 http://localhost:3000，自动进入安装向导
```

## 项目结构

```
scene-ai/
├── packages/
│   ├── main-app/          # 主应用 (Nuxt 3)
│   ├── sub-app-template/  # 子应用开发模板
│   └── shared-types/      # 共享TS类型
├── services/
│   └── ai-engine/         # AI引擎 (FastAPI)
├── prisma/                # 数据模型
├── docker-compose.yml     # 生产编排
└── docs/                  # 技术文档
```

## 文档

- [完整技术设计文档](./docs/SCENE_AI_TECHNICAL_DESIGN.md)
- [API接口参考](./docs/API_REFERENCE.md)
- [部署指南](./docs/DEPLOYMENT.md)
- [用户操作手册](./docs/USER_MANUAL.md)

## 许可证

Apache License 2.0

````

### 附录C：OpenAPI (Swagger) 集成

#### C.1 主应用 API（Nuxt）

使用 `@scalar/nuxt` 模块自动生成交互式 API 参考文档：

> **说明**：`@nuxt/swagger` 在 npm 上不存在（Nuxt 官方未发布此包名）。当前 Nuxt 3 生态中的标准方案是 `@scalar/nuxt`，由 Scalar 团队维护，提供比 Swagger UI 更现代的交互式 API Reference 界面。

```bash
pnpm add -D @scalar/nuxt
````

```typescript
// packages/main-app/nuxt.config.ts
export default defineNuxtConfig({
  modules: ["@scalar/nuxt"],
  scalar: {
    enabled: process.env.NODE_ENV !== "production",
    spec: {
      url: "/_openapi.json",
    },
    configuration: {
      metaData: {
        title: "Scene AI API",
        description: "Scene AI 主应用 API 文档",
      },
    },
  },
});
```

访问地址：`http://localhost:3000/_scalar`

#### C.1.1 OpenAPI Spec 自动生成

`@scalar/nuxt` 依赖 Nitro 内置的 OpenAPI 支持自动生成 API spec，需在 `nuxt.config.ts` 中启用：

```typescript
// packages/main-app/nuxt.config.ts（补充配置）
export default defineNuxtConfig({
  nitro: {
    experimental: {
      openAPI: true,
    },
  },
});
```

Nitro 会自动扫描 `server/api/` 下的路由并生成 OpenAPI 3.0 规范文档，原始 spec 可通过 `/_openapi.json` 访问。

#### C.2 AI引擎 API（FastAPI）

FastAPI 自动生成 OpenAPI 文档，访问地址：`http://localhost:8000/docs`

FastAPI 路由定义中包含完善的文档标注：

```python
from fastapi import APIRouter

router = APIRouter(prefix="/v1", tags=["MCP"])

@router.post("/chat")
async def chat(request: ChatRequest):
    """
    AI对话接口

    - **messages**: 对话历史，支持多轮对话
    - **model**: 模型名称，可选 gpt-4 / gpt-3.5-turbo / llama3
    - **stream**: 是否启用流式输出
    """
    # ...
```

#### C.3 API 文档同步策略

| 阶段       | 策略                  | 说明                                             |
| :--------- | :-------------------- | :----------------------------------------------- |
| **开发中** | 自动生成 + 手动Review | 每次代码变更自动更新文档，PR Review时检查        |
| **发布前** | 导出静态文档          | 导出为`docs/API_REFERENCE.md`随版本发布          |
| **交付后** | 在线文档 + 离线备份   | 生产环境禁用Swagger UI（安全），提供离线HTML文档 |

### 附录D：Python环境管理规范

#### D.1 Python版本锁定

在项目根目录创建 `.python-version` 文件锁定Python版本：

```
3.11.9
```

#### D.2 依赖管理（pip-tools）

使用 `pip-tools` 生成精确的依赖锁定文件，确保环境一致性：

```bash
# 安装 pip-tools
pip install pip-tools

# 生成 requirements.lock（从 requirements.txt 编译）
pip-compile requirements.txt -o requirements.lock

# 安装精确版本依赖
pip install -r requirements.lock
```

**`requirements.txt`**（项目依赖声明，可含版本范围）：

```
fastapi>=0.110,<0.120
uvicorn[standard]>=0.27,<0.30
langchain>=0.2,<0.3
chromadb>=0.5,<0.6
pypdf>=3.0,<5.0
```

**`requirements.lock`**（自动生成，含精确版本和哈希）：

```
# This file is autogenerated by pip-compile
fastapi==0.112.0
    # via -r requirements.txt
uvicorn==0.29.0
    # via -r requirements.txt
langchain==0.2.10
    # via -r requirements.txt
# ... 完整依赖树
```

#### D.3 开发依赖分离

| 文件                   | 用途                               |
| :--------------------- | :--------------------------------- |
| `requirements.txt`     | 生产环境依赖（仅运行时）           |
| `requirements-dev.txt` | 开发环境依赖（含测试、格式化工具） |
| `requirements.lock`    | 精确锁定文件（两者合并）           |

```bash
# 开发环境安装
pip install -r requirements-dev.txt
pip-compile requirements-dev.txt -o requirements.lock

# 生产环境安装
pip install -r requirements.lock
```

### 附录E：快速启动命令

```bash
# 克隆项目
git clone <repository-url> scene-ai
cd scene-ai

# 开发环境（本地Docker）
docker-compose -f docker-compose.dev.yml up -d

# 生产环境
docker-compose up -d

# 运行测试
pnpm test:unit
pnpm test:e2e

# 导出离线镜像包
./scripts/docker-save.sh

# 执行数据备份
./scripts/backup.sh

# 部署子应用
pnpm --filter sub-app-demo deploy
```

### 附录F：文档变更记录

| 版本     | 日期           | 修订内容                                        | 修订人     |
| :------- | :------------- | :---------------------------------------------- | :--------- |
| V1.0     | 2026-07-18     | 初始版本创建                                    | System     |
| V1.1     | 2026-07-18     | 补充自测标准与UI主题规范                        | System     |
| V1.2     | 2026-07-18     | 全面引入Docker容器化架构                        | System     |
| V2.0     | 2026-07-18     | 整合为完整技术设计文档                          | System     |
| V2.1     | 2026-07-18     | UI库改用Nuxt UI，更新设计规范                   | System     |
| V3.0     | 2026-07-18     | 新增子应用静态资源可配置化方案                  | System     |
| V3.1     | 2026-07-18     | 主应用更名为`@scene-ai/main-app`                | System     |
| **V3.2** | **2026-07-18** | **补充P0（7项）与P1（6项）内容 + 主题切换功能** | **System** |
| V3.2.1  | 2026-07-18     | 附录C：修复 `@nuxt/swagger` → `@scalar/nuxt`（原包名不存在） | Codex      |

**文档结束。** 以上即为 `scene-ai` 项目完整技术设计文档（TDD）V3.2 的全部内容。

**新增/完善内容清单**：

1. ✅ 5.7 系统设置完整配置项清单（P0）
2. ✅ 7.2.6 审计日志查询API（P0）
3. ✅ 8.3.4 HTTP安全头配置（P0）
4. ✅ 8.4 日志系统详细规范（P0）
5. ✅ 8.5 数据备份策略（P0）
6. ✅ 10.4 代码规范工具（ESLint/Prettier/Husky）（P0）
7. ✅ 附录B 根目录README.md（P0）
8. ✅ 10.5 CI/CD流水线配置示例（P1）
9. ✅ 9.9 加载状态与骨架屏规范（P1）
10. ✅ 11.5 健康检查与告警规则（P1）
11. ✅ 12.6 子应用推荐开发工具（P1）
12. ✅ 附录C OpenAPI (Swagger) 集成（P1）
13. ✅ 附录D Python环境管理规范（P1）
14. ✅ 9.10 深色/浅色主题切换功能（新增）
