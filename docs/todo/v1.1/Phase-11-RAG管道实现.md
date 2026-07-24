# Phase 11：RAG 管道实现

> 目标：实现文档解析 → 切片 → 向量嵌入 → 检索的完整 RAG 管道

## 任务清单

| # | 任务 | 状态 | 负责人 | 完成日期 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 文档解析（PDF/TXT/Markdown） | ✅ | System | 2026-07-21 | 待分配 | 待定 |
| 2 | 智能切片（chunking）服务 | ✅ | System | 2026-07-21 | 待分配 | 待定 |
| 3 | 向量嵌入与 ChromaDB 存储 | ✅ | System | 2026-07-21 | 待分配 | 待定 |
| 4 | RAG 检索 + 引用片段返回 | ✅ | System | 2026-07-21 | 待分配 | 待定 |
| 5 | BFF 代理（/api/ai/rag） | ✅ | System | 2026-07-21 | 待分配 | 待定 |

## 产出文件

- `services/ai-engine/app/routers/v1/rag.py`
- `services/ai-engine/app/routers/v1/embeddings.py`
- `services/ai-engine/app/services/rag_service.py`
- `services/ai-engine/app/services/chunking.py`

## 验收标准

- [x] PDF/TXT/MD 文档可成功解析并入库
- [x] RAG 检索返回 Top-K 结果含引用来源
- [x] 检索响应时间 ≤2s
