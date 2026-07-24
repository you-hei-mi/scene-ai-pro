# Phase 8：Docker 容器化

> 目标：docker compose up -d 一键启动全栈

## 任务清单

| # | 任务 | 状态 | 负责人 | 完成日期 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 编写主应用 Dockerfile（多阶段构建） | ✅ | System | 2026-07-20 |
| 2 | 编写 AI 引擎 Dockerfile | ✅ | System | 2026-07-20 |
| 3 | 编写 docker-compose.yml 四服务编排 | ✅ | System | 2026-07-20 |
| 4 | 编写 docker-compose.dev.yml 开发覆盖 | ✅ | System | 2026-07-20 |
| 5 | 编写运维脚本（备份/部署） | ✅ | System | 2026-07-20 |

## 验收标准

- [x] docker compose up -d 成功启动所有 4 个服务
- [x] 主应用 Dockerfile 多阶段构建（builder → runner），镜像体积 < 500MB
- [x] AI 引擎 Dockerfile 基于 python:3.11-slim，镜像体积合理
- [x] 所有容器配置 healthcheck 健康检查
- [x] PostgreSQL 和 Redis 数据通过 volume 持久化
- [x] 容器间网络隔离为 scene-net
- [x] docker-compose.dev.yml 支持源码挂载热重载
- [x] scripts/backup.sh 可正确备份数据库/向量库/上传文件/场景资源
- [x] scripts/deploy-scenes.ts 支持子应用部署到配置路径
- [x] 所有容器配置资源限制（CPU/内存）

## 产出文件

- `packages/main-app/Dockerfile` — 主应用镜像
- `services/ai-engine/Dockerfile` — AI 引擎镜像
- `docker-compose.yml` — 生产环境编排
- `docker-compose.dev.yml` — 开发环境编排
- `scripts/backup.sh` — 全量备份
- `scripts/deploy-scenes.ts` — 场景部署

## 服务架构

```
┌─────────────────────────────────────┐
│         scene-main-app (3000)       │
│         Nuxt 3 + Node.js 18        │
└──────────────┬──────────────────────┘
               │
    ┌──────────┼──────────┐
    │          │          │
    ▼          ▼          ▼
┌───────┐ ┌───────┐ ┌──────────┐
│scene-db│ │scene- │ │scene-    │
│(5432)  │ │redis  │ │engine    │
│PG 15   │ │(6379) │ │(8000)    │
└───────┘ └───────┘ └──────────┘
```

## 备注

Docker 化确保开发环境和生产环境一致性。开发环境使用 SQLite + 源码挂载，生产环境使用 PostgreSQL + 构建产物。健康检查确保服务正确的启动顺序依赖（DB → Redis → Engine → Main App）。容器间通过 scene-net 网络通信。
