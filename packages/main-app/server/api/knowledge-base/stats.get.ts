/**
 * 知识库文档总数统计
 * GET /api/knowledge-base/stats
 */
import { prisma } from "../../utils/prisma";

export default defineEventHandler(async () => {
  const count = await prisma.document.count();
  return { totalDocs: count };
});
