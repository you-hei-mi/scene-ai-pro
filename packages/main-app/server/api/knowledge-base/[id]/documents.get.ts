/**
 * 知识库文档列表 — 查询指定知识库下的所有文档
 * GET /api/knowledge-base/:id/documents
 */
import { prisma } from "../../../utils/prisma";

export default defineEventHandler(async (event) => {
  const kbId = getRouterParam(event, "id");
  if (!kbId) throw createError({ statusCode: 400, message: "缺少知识库 ID" });

  const docs = await prisma.document.findMany({
    where: { knowledgeBaseId: kbId },
    orderBy: { createdAt: "desc" },
  });

  return docs;
});