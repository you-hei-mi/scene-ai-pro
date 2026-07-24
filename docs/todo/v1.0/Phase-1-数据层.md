# Phase 1：数据层

> 目标：Prisma Schema 完整定义，SQLite 本地可建表，Seed 可执行

## 任务清单

| # | 任务 | 状态 | 负责人 | 完成日期 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 编写完整 Prisma Schema（10 个模型） | ✅ | System | 2026-07-18 |
| 2 | 创建初始迁移并生成 Prisma Client | ✅ | System | 2026-07-18 |
| 3 | 编写 Seed 脚本（SuperAdmin + 4角色 + 权限 + 配置） | ✅ | System | 2026-07-18 |
| 4 | 创建 server/utils/prisma.ts（Client 单例） | ✅ | System | 2026-07-18 |
| 5 | 验证数据层端到端 | ⬜ | — | — |

## 任务详情

### 1. Prisma Schema（10 个模型）

数据模型映射：

| 模型 | 表名 | 说明 |
| :--- | :--- | :--- |
| User | scene_users | 用户 |
| Role | scene_roles | 角色 |
| Permission | scene_permissions | 权限 |
| OfflineToken | scene_offline_tokens | 离线令牌 |
| Skill | scene_skills | AI Skill |
| SubApp | scene_sub_apps | 场景/子应用 |
| SystemConfig | scene_system_configs | 系统配置 |
| AuditLog | scene_audit_logs | 审计日志 |
| KnowledgeBase | scene_knowledge_bases | 知识库 |
| Document | scene_documents | 文档 |

### 5. 验证数据层端到端（待完成）

```bash
prisma migrate reset --force
prisma generate
prisma db seed
# 验证：所有表存在、Seed 数据正确
```

## 验收标准

- [x] `prisma migrate dev` 成功建表
- [x] `prisma db seed` 注入种子数据
- [x] Prisma Client 可正常查询
- [ ] `prisma migrate reset → generate → seed` 全流程可重复执行

## 数据库文件

- SQLite：`packages/main-app/prisma/dev.db`（135KB）
- Schema：`packages/main-app/prisma/schema.prisma`

## 备注

数据层是整个系统的基础。Provider 为 sqlite（本地开发），生产环境通过 DATABASE_URL 切换到 PostgreSQL。
