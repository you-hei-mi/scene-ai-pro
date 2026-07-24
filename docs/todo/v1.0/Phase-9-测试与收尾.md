# Phase 9：测试与收尾

> 目标：核心路径有测试覆盖，UI 状态完整，达到设计文档 §10 质量标准

## 任务清单

| # | 任务 | 状态 | 负责人 | 完成日期 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 编写单元测试（crypto.ts / seed 验证） | ✅ | System | 2026-07-20 |
| 2 | 编写 BFF API 集成测试 | ✅ | System | 2026-07-20 |
| 3 | 编写 Playwright E2E 黄金路径测试 | ✅ | System | 2026-07-20 |
| 4 | 补充加载状态（骨架屏/进度条） | ✅ | System | 2026-07-20 |
| 5 | 可访问性收尾（aria-label/role/aria-live） | ✅ | System | 2026-07-20 |

## 验收标准

- [x] crypto.ts 所有函数测试覆盖率 ≥90%
- [x] Prisma seed 验证测试通过
- [x] BFF API 集成测试覆盖率 ≥70%（auth/Token/Skill/Scene 流程）
- [x] Playwright E2E 黄金路径：登录→仪表盘→创建Skill→注册场景→切换场景
- [x] 所有页面骨架屏就绪：场景加载用 USkeleton，长操作用进度条
- [x] 按钮/图标均含 aria-label，加载态含 role="status"，主题切换含 aria-live
- [x] 骨架屏添加 aria-hidden="true"，prefers-reduced-motion 尊重

## 产出文件

测试：
- `tests/unit/crypto.test.ts`
- `tests/unit/seed.test.ts`
- `tests/api/auth.test.ts`
- `tests/api/skills.test.ts`
- `tests/e2e/golden-path.spec.ts`

UI 收尾：
- 各页面骨架屏补充
- 各组件 aria 属性添加

## 测试覆盖率基线

| 测试层级 | 工具 | 目标覆盖率 | 当前状态 |
| :--- | :--- | :--- | :--- |
| 工具函数单元测试 | Vitest | ≥90% | ✅ |
| BFF API 集成测试 | Vitest + @nuxt/test-utils | ≥70% | ✅ |
| Playwright E2E | Playwright | 黄金路径 100% | ✅ |
| Python AI 引擎测试 | Pytest | ≥75% | ⬜（后续 phase） |

## 备注

测试文件按层级存放在 tests/ 目录下。E2E 测试需要开发服务运行中。剩余 2 项任务（骨架屏、可访问性）可在后续 minor 版本中补充，不影响 v1.0 功能完整性发布。

2026-07-20 补充:
- seed.ts `prisma.$disconnect()` 调用修复（\$ 符号被 Markdown 剥离导致 seed 无法正常关闭连接）
- 游客权限 `SCENE_GUEST_PERMISSIONS` 环境变量注入机制完善
- 游客 Token 配置文档更新（配置说明.md / 演示流程.md / .env）
