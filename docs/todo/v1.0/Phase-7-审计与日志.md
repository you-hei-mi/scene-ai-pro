# Phase 7：审计与日志

> 目标：操作全程可追溯，日志结构化，管理界面可查询

## 任务清单

| # | 任务 | 状态 | 负责人 | 完成日期 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 创建审计中间件 server/middleware/audit.ts | ✅ | System | 2026-07-19 |
| 2 | 创建审计日志查询 API | ✅ | System | 2026-07-19 |
| 3 | 创建审计日志页面 | ✅ | System | 2026-07-19 |
| 4 | 创建结构化日志工具 server/utils/logger.ts | ✅ | System | 2026-07-19 |

## 验收标准

- [x] 审计中间件拦截所有 /api/** 请求，记录审计信息
- [x] 审计记录含 userId/action/durationMs/ip/userAgent/statusCode
- [x] 审计日志查询支持分页 + 多维筛选（userId/action/日期/状态码）
- [x] 仅 SuperAdmin/Auditor 角色可访问审计日志
- [x] 审计日志页面含筛选栏 + 表格 + 分页器 + 详情弹窗
- [x] logger.ts 输出结构化 JSON 日志（level/service/traceId/message/metadata）
- [x] 敏感信息脱敏（password/token/apiKey/email/ip）
- [x] 未认证用户的审计日志 userId 字段为 "anonymous" 且不触发外键错误

## 产出文件

- `server/middleware/audit.ts` — 审计中间件
- `server/api/audit/logs.get.ts` — 审计日志查询
- `server/utils/logger.ts` — 结构化日志工具
- `pages/system/audit.vue` — 审计日志管理页面

## 日志格式规范

```json
{
  "level": "info",
  "service": "scene-ai-bff",
  "traceId": "uuid-v4",
  "timestamp": "ISO8601",
  "message": "操作描述",
  "metadata": {
    "userId": "uuid",
    "action": "api:call",
    "durationMs": 123,
    "statusCode": 200
  }
}
```

## 备注

审计中间件是安全合规的关键组件。该中间件在 auth 中间件之后执行，确保能获取到 event.context.user。对于未认证请求（如登录页面），userId 设为 "anonymous" 避免外键约束错误。敏感信息脱敏在日志输出前完成，不可逆。
