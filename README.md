# Scene AI —— 私有化场景AI应用系统

[![版本](https://img.shields.io/badge/version-v1.0-blue)](./docs/todo/v1.0/)
[![Docker](https://img.shields.io/badge/docker-ready-2496ED)](./docker-compose.yml)
[![Nuxt](https://img.shields.io/badge/Nuxt-3.21-00DC82)](https://nuxt.com)

## 项目简介

**Scene AI** 是一套面向**私有化、离线网络环境**设计的轻量级 AI 应用快速搭建平台。允许企业在完全不依赖互联网的情况下，通过**模块化组装**和**可视化配置**，快速构建专属的 AI 问答助手、RAG 知识库应用或智能体（Agent）工作流。

## 核心特性

- 🔒 **离线优先**：所有数据存储于本地，无需外网，绝不上传云端
- 🧩 **模块化架构**：主应用 + 动态加载子应用，热插拔扩展
- 🤖 **AI 引擎**：MCP 多模型协调 + RAG 向量检索
- 🐳 **容器化交付**：Docker 一键部署，环境完全一致
- 🎨 **精致 UI**：暗色/亮色双主题，基于 Nuxt UI v4 设计系统
- ⚙️ **配置可扩展**：存储路径等关键配置支持运行时动态修改
- 📊 **审计日志**：全操作可追溯，满足等保合规要求

## 技术栈

| 层级 | 技术 |
| :--- | :--- |
| 前端 | Vue 3 + Nuxt 3 + Nuxt UI v4 + Tailwind CSS v4 |
| BFF | Nuxt Server (Nitro) + Prisma ORM |
| AI 引擎 | Python 3.11 + FastAPI + LangChain + ChromaDB |
| 数据库 | SQLite (开发) / PostgreSQL 15 (生产) + PGVector |
| 缓存 | Redis 7 |
| 容器 | Docker + Docker Compose |

## 项目结构

```
scene-ai/
├── packages/
│   ├── main-app/              # Nuxt 3 主应用 (BFF + 微前端基座)
│   ├── sub-app-template/      # 子应用开发模板 (Vite lib 模式)
│   └── shared-types/          # 前后端共享 TS 接口
├── services/
│   └── ai-engine/             # FastAPI AI 引擎
├── docs/                      # 项目文档
├── scripts/                   # 运维脚本
├── docker-compose.yml         # 4 容器编排
└── docker-compose.dev.yml     # 开发环境覆盖
```

## 快速开始

### 开发环境

```bash
# 1. 安装依赖
pnpm install

# 2. 初始化数据库
pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:seed

# 3. 启动开发服务
pnpm dev

# 4. 访问系统
# 主应用: http://localhost:3000
# AI 引擎: http://localhost:8000/docs
```

### 首次使用

打开浏览器访问 `http://localhost:3000`，系统会自动进入安装向导引导完成初始化配置。

管理员默认账号：`admin@scene-ai.local`

### 生产部署（Docker）

```bash
docker compose up -d
```

详见 [生产部署指南](./docs/生产部署.md)

## 文档导航

| 文档 | 说明 |
| :--- | :--- |
| [快速启动](./docs/快速启动.md) | 环境准备、安装依赖、启动服务 |
| [架构说明](./docs/架构说明.md) | 系统架构、模块关系、数据流 |
| [配置说明](./docs/配置说明.md) | 环境变量、系统配置项详解 |
| [演示流程](./docs/演示流程.md) | 功能演示步骤与预期效果 |
| [生产部署](./docs/生产部署.md) | Docker 部署、离线交付、安全加固 |
| [知识库治理](./docs/知识库治理.md) | RAG 知识库建设与维护规范 |
| [运营监控](./docs/运营监控.md) | 健康检查、日志、告警规则 |
| [路线图](./docs/路线图.md) | 版本规划与迭代计划 |
| [开发计划](./docs/todo/v1.0/) | 版本开发任务追踪 |
| [完整设计文档](./Scene%20AI%20私有化场景AI应用系统%20——%20完整技术设计文档.md) | 技术设计详细规范 |

## 许可证

Apache License 2.0
