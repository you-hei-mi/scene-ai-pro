# Phase 3：核心平台 UI

> 目标：主界面框架可看可用，设置有界面，安装向导引导首次部署

## 任务清单

| # | 任务 | 状态 | 负责人 | 完成日期 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 创建 layouts/default.vue 主布局 | ✅ | System | 2026-07-19 |
| 2 | 实现主题切换 ThemeToggle.vue | ✅ | System | 2026-07-19 |
| 3 | 创建仪表盘 pages/index.vue | ✅ | System | 2026-07-19 |
| 4 | 创建系统设置页面（通用/存储/Token/角色） | ✅ | System | 2026-07-19 |
| 5 | 创建安装向导 pages/install/index.vue | ✅ | System | 2026-07-19 |

## 验收标准

- [x] 侧边栏可折叠/展开（296px / 72px），顶部导航栏 88px 高
- [x] 玻璃态面板样式生效（backdrop-filter: blur(18px)）
- [x] 暗色/亮色主题切换动画流畅，子应用自动继承
- [x] 仪表盘显示系统概览统计 + 最近操作日志
- [x] 系统设置页面各配置项可保存并生效
- [x] 安装向导四步流程完整可用
- [x] 首次访问（数据库为空）自动跳转安装向导
- [x] 所有页面遵循设计文档 §9 主题令牌

## 产出文件

- `layouts/default.vue` — 主布局（侧边栏 + 顶栏 + 内容区）
- `components/ThemeToggle.vue` — 主题切换组件
- `pages/index.vue` — 仪表盘
- `pages/system/settings.vue` — 通用设置
- `pages/system/storage-settings.vue` — 存储配置
- `pages/system/tokens.vue` — Token 管理
- `pages/system/roles.vue` — 角色管理
- `pages/install/index.vue` — 安装向导
- `middleware/setup.ts` — 安装向导拦截

## 备注

布局组件是全局 UI 骨架。侧边栏使用 Nuxt UI 组件库构建，不引入额外 UI 库。玻璃态面板使用 CSS backdrop-filter 实现，避免图片背景依赖。安装向导检测逻辑放在 setup 中间件中。

## 设计规范要点

- **侧边栏**：宽度 296px（展开）/ 72px（折叠），左侧排列二级菜单
- **顶栏**：高度 88px，含面包屑 + 主题切换 + 用户菜单
- **内容区**：自适应宽度，带 padding: 24px
- **主题令牌**：颜色使用 CSS 变量（--color-primary-* / --color-gray-*），按设计文档 §9.8 定义
- **圆角**：卡片 8px，按钮 6px，输入框 4px，同一视图内统一
