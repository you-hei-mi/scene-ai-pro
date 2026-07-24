/**
 * 删除知识库及其所有文档
 * DELETE /api/knowledge-base/:id
 */
import { prisma } from "../../utils/prisma";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  if (!id) throw createError({ statusCode: 400, message: "缺少知识库 ID" });

  const kb = await prisma.knowledgeBase.findUnique({ where: { id } });
  if (!kb) throw createError({ statusCode: 404, message: "知识库不存在" });

  // 先删除所有关联文档（Prisma cascade 需要显式处理）
  await prisma.document.deleteMany({ where: { knowledgeBaseId: id } });
  await prisma.knowledgeBase.delete({ where: { id } });

  return { success: true };
});