# Phase 2：认证与权限

> 目标：能登录、能生成离线 Token、能校验权限

## 任务清单

| # | 任务 | 状态 |
| :--- | :--- | :--- |
| 1 | 实现加密工具 crypto.ts | ✅ |
| 2 | 创建认证中间件 auth.ts | ✅ |
| 3 | 创建登录 API + 页面 | ✅ |
| 4 | 创建离线 Token 管理 API + UI | ✅ |
| 5 | 创建 RBAC 权限系统 | ✅ |
| 6 | 修复 auth/permission 中间件鉴权逻辑 | ✅ |

## 任务详情

### crypto.ts（加密工具）

- hashPassword / verifyPassword（bcrypt，盐值 10 轮）
- sha256（SHA256 哈希）
- generateToken（64 位 hex 随机 Token）
- encryptAES / decryptAES（AES-256-CBC）

### auth.ts（认证中间件）

- 解析 Authorization: Bearer {token}
- Token SHA256 后查 OfflineToken 表
- 校验未吊销、未过期
- 注入 event.context.user
- 仅拦截 /api/ 路由（页面路由放行）

### 登录

- POST /api/auth/login（email + password）
- pages/login.vue（密码登录 + Token 登录）
- composables/useAuth.ts

### 权限

- composables/usePermission.ts：can(action, resource)
- server/middleware/permission.ts：角色权限矩阵
- pages/system/roles.vue：角色管理

## 安全要求

- Token 不存明文（SHA256 哈希入库）
- 密码 bcrypt 哈希
- 登录失败记录审计日志
