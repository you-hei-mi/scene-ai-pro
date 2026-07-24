/**
 * 知识库列表 — 返回所有知识库并附带文档数量
 * GET /api/knowledge-base
 */
import { prisma } from "../../utils/prisma";

export default defineEventHandler(async () => {
  const kbs = await prisma.knowledgeBase.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { documents: true } } },
  });

  return kbs.map((kb) => ({
    id: kb.id,
    name: kb.name,
    description: kb.description,
    documentCount: (kb as any)._count?.documents ?? 0,
    createdAt: kb.createdAt,
  }));
});