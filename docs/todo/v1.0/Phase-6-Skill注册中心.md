# Phase 6：Skill 注册中心

> 目标：能注册 AI Skill，优先级排序，启用/禁用热生效

## 任务清单

| # | 任务 | 状态 | 负责人 | 完成日期 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 创建 Skill CRUD API | ✅ | System | 2026-07-19 |
| 2 | 创建 Skill 管理页面 | ✅ | System | 2026-07-19 |

## 验收标准

- [x] POST /api/skills/register 注册 Skill，operationId 唯一校验
- [x] operationId 冲突返回 409 Conflict
- [x] GET /api/skills 按 priority DESC 排序返回
- [x] PUT /api/skills/[id]/toggle 启用/禁用热生效
- [x] DELETE /api/skills/[id] 级联删除关联数据
- [x] Skill 管理页面支持列表查看 + 启用/禁用开关
- [x] Skill 注册表单含 JSON Schema 编辑器
- [x] 禁用 Skill 不参与后续编排但保留配置

## 产出文件

- `server/api/skills/register.post.ts` — 注册 Skill
- `server/api/skills/index.get.ts` — Skill 列表
- `server/api/skills/[id].delete.ts` — 删除 Skill
- `server/api/skills/[id]/toggle.put.ts` — 启用/禁用
- `pages/skill-manager/index.vue` — Skill 列表管理
- `pages/skill-manager/register.vue` — Skill 注册表单

## Skill 数据模型

```typescript
interface Skill {
  id: string
  name: string // Skill 名称
  operationId: string // 唯一操作标识
  description: string // 功能描述
  priority: number // 优先级（越大越先匹配）
  enabled: boolean // 是否启用
  schema: JSON // JSON Schema 定义输入参数
  createdAt: Date
  updatedAt: Date
}
```

## 备注

Skill 是后续 AI 编排的基础。operationId 全局唯一，用于 MCP 协调器的功能路由。优先级决定 Skill 匹配顺序，高优先级 Skill 先被尝试。JSON Schema 用于定义 Skill 的输入参数结构，便于前端动态生成表单。
