/**
 * 删除知识库中的单个文档
 * DELETE /api/knowledge-base/:id/documents/:docId
 */
import { prisma } from "../../../../utils/prisma";

export default defineEventHandler(async (event) => {
  const docId = getRouterParam(event, "docId");
  if (!docId) throw createError({ statusCode: 400, message: "缺少文档 ID" });

  const doc = await prisma.document.findUnique({ where: { id: docId } });
  if (!doc) throw createError({ statusCode: 404, message: "文档不存在" });

  // 删除物理文件（如果存在）
  if (doc.filePath) {
    try {
      const fs = await import("fs/promises");
      await fs.unlink(doc.filePath);
    } catch { /* 文件可能已被删除 */ }
  }

  await prisma.document.delete({ where: { id: docId } });

  return { success: true };
});