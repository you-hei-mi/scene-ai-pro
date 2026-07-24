# Scene AI 架构设计概览

> 本文档为架构设计概要，完整技术细节见 [技术设计文档](./Scene%20AI%20私有化场景AI应用系统%20——%20完整技术设计文档.md)

## 1. 架构全景

```
Browser (HTTPS / 离线Token)
       │
       ▼
┌──────────────────────────────────────┐
│  Nuxt BFF (port 3000)                │
│  ┌──────────┐ ┌──────────┐          │
│  │ 页面路由  │ │ API 代理  │          │
│  └──────────┘ └──────────┘          │
│  ┌──────────┐ ┌──────────┐          │
│  │ 鉴权中间件│ │ 审计中间件│          │
│  └──────────┘ └──────────┘          │
└──────┬───────────────┬───────────────┘
       │               │
       ▼               ▼
┌──────────────┐ ┌──────────────────────┐
│ PostgreSQL   │ │ FastAPI AI Engine    │
│ + PGVector   │ │ (port 8000)          │
│ + Redis      │ │ MCP / RAG / Embedding│
└──────────────┘ └──────────────────────┘
```

## 2. 核心设计决策

| 决策 | 方案 | 理由 |
| :--- | :--- | :--- |
| 前后端分离 | Nuxt BFF 代理 | 前端不直连 AI 引擎，统一鉴权 |
| 微前端 | Vite lib 模式打包 .es.js | 运行时动态 import，切换不刷新 |
| 数据库 | SQLite(开发) / PostgreSQL(生产) | Prisma 抽象，无缝切换 |
| AI 引擎 | Python FastAPI 独立微服务 | LangChain 生态，独立扩缩容 |
| 容器化 | Docker Compose 四容器 | 一键部署，环境统一 |
| 认证 | 离线 Token (SHA256 哈希) | 离线环境无需 JWT 密钥分发 |

## 3. 模块架构

```
packages/main-app/
├── pages/              # 6 页面模块
│   ├── index           # 仪表盘
│   ├── login           # 登录（账号密码/离线Token）
│   ├── install         # 首次安装向导
│   ├── skill-manager/  # Skill 注册与管理
│   ├── scene-manager/  # 场景（子应用）管理
│   └── system/         # 系统设置/Token/角色/审计/存储
├── server/
│   ├── api/            # 18 个 API 端点
│   │   ├── auth/       # 登录认证
│   │   ├── token/      # 离线 Token 管理
│   │   ├── skills/     # Skill CRUD + 启用/禁用
│   │   ├── scenes/     # 子应用注册与管理
│   │   ├── config/     # 系统配置（含存储路径）
│   │   ├── audit/      # 审计日志查询
│   │   └── ai/         # AI Mock 接口
│   ├── middleware/      # auth / permission / audit
│   ├── services/        # PathService（路径抽象）
│   └── utils/           # crypto / logger / prisma
```

## 4. 数据模型

```
User ──┬── Role ──┬── Permission
       │          │
       ├── OfflineToken
       └── AuditLog

Skill (独立实体，优先级排序)

SubApp (场景，动态加载)

SystemConfig (K/V 配置，运行时可变)

KnowledgeBase ──┬── Document
```

## 5. 安全架构

- **密码**：bcrypt 哈希，盐值 10 轮
- **Token**：64 位 hex 随机串，SHA256 哈希存储，不存明文
- **API Key**：AES-256-CBC 加密存储
- **路径校验**：禁止 `..` 目录遍历，仅允许绝对路径
- **安全头**：X-Content-Type-Options / X-Frame-Options / CSP
- **日志脱敏**：password, token, apiKey, email, ip 自动脱敏

## 6. 配置优先级

```
数据库 SystemConfig 表 (最高)
    ↓ 覆盖
环境变量 (.env)
    ↓ 覆盖
代码默认值 (最低)
```

## 7. 子应用生命周期

```
注册 → 构建 → 部署至存储路径 → import() → mount()
                                              │
切换场景 ←── unmount() ←──────────────────────┘
```

- `vue` 和 `@nuxt/ui` 设为 external，共享 Vue 实例
- 加载期间展示骨架屏，失败展示错误边界 + 重试按钮
