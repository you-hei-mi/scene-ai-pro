# Phase 5：子应用系统

> 目标：能注册场景、能动态加载子应用、能配置存储路径

## 任务清单

| # | 任务 | 状态 | 负责人 | 完成日期 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 创建 SubApp CRUD API | ✅ | System | 2026-07-19 |
| 2 | 实现 PathService 路径服务 | ✅ | System | 2026-07-19 |
| 3 | 创建 SceneContainer 动态加载容器 | ✅ | System | 2026-07-19 |
| 4 | 创建场景管理页面 + 模板市场 | ✅ | System | 2026-07-19 |
| 5 | 创建存储配置 API + useSceneApp 跨应用通信 | ✅ | System | 2026-07-19 |

## 验收标准

- [x] POST /api/scenes 注册子应用，自动生成 sceneId
- [x] GET /api/scenes 返回子应用列表（含完整 entryUrl）
- [x] PathService 路径校验阻断 ../ 目录遍历攻击
- [x] SceneContainer 可动态 import() 子应用并执行 mount()
- [x] 切换场景时调用旧实例 unmount() 防止内存泄漏
- [x] 子应用加载失败展示错误边界 + 重试按钮
- [x] 加载期间展示骨架屏（USkeleton）
- [x] PUT /api/config/scenes 修改存储路径后实时生效
- [x] useSceneApp 暴露 chat/rag/getUser/can 到 window.__SCENE_AI__

## 产出文件

- `server/api/scenes/index.get.ts` — 子应用列表
- `server/api/scenes/index.post.ts` — 注册子应用
- `server/api/scenes/[id].delete.ts` — 删除子应用
- `server/api/scenes/[id]/toggle.put.ts` — 启用/禁用
- `server/api/config/scenes.get.ts` — 读取存储配置
- `server/api/config/scenes.put.ts` — 修改存储配置（仅 SuperAdmin）
- `server/services/PathService.ts` — 路径服务（单例）
- `components/micro-app/SceneContainer.vue` — 动态加载容器
- `composables/useSceneApp.ts` — 跨应用通信桥接
- `pages/scene-manager/index.vue` — 场景管理
- `pages/scene-manager/market.vue` — 模板市场

## 备注

子应用是平台扩展性的核心。PathService 是所有路径操作的唯一入口，必须严格校验。SceneContainer 是微前端基座的核心组件，需处理加载、卸载、错误三种状态。跨应用通信通过 window.__SCENE_AI__ 全局对象实现，子应用通过 inject 消费。
