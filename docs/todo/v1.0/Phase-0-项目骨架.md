# Phase 0：项目骨架搭建

> 目标：Monorepo 可启动，Nuxt 项目跑通，Python 项目可 import

## 任务清单

| # | 任务 | 状态 | 负责人 | 完成日期 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 初始化 pnpm Monorepo 工作空间 | ✅ | System | 2026-07-18 |
| 2 | 创建 packages/main-app Nuxt 3 项目 | ✅ | System | 2026-07-18 |
| 3 | 配置 Nuxt UI v4 + Tailwind CSS v4 + color-mode | ✅ | System | 2026-07-18 |
| 4 | 创建 packages/shared-types 共享接口 | ✅ | System | 2026-07-18 |
| 5 | 创建 packages/sub-app-template Vite lib 模板 | ✅ | System | 2026-07-18 |
| 6 | 创建 services/ai-engine Python 项目 | ✅ | System | 2026-07-18 |
| 7 | 配置 ESLint / Prettier / EditorConfig / Husky | ✅ | System | 2026-07-18 |

## 验收标准

- [x] `pnpm install` 成功
- [x] `pnpm dev` Nuxt 项目可启动
- [x] `python app/main.py` AI 引擎可 import
- [x] Nuxt UI 组件可渲染
- [x] 代码规范工具生效

## 产出文件

- `pnpm-workspace.yaml`
- `packages/main-app/nuxt.config.ts`
- `packages/main-app/app.vue`
- `packages/main-app/assets/css/main.css`
- `packages/shared-types/index.ts`
- `packages/sub-app-template/src/entry.ts`
- `services/ai-engine/app/main.py`
- `.eslintrc.js` / `.prettierrc` / `.editorconfig`

## 备注

Phase 0 为后续所有 Phase 提供基础设施。确保每个子包可独立开发。
