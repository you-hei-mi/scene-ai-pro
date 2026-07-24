/**
 * 创建知识库
 * POST /api/knowledge-base
 */
import { prisma } from "../../utils/prisma";

export default defineEventHandler(async (event) => {
  const body = await readBody<{ name: string; description?: string }>(event);

  if (!body.name || !body.name.trim()) {
    throw createError({ statusCode: 400, message: "知识库名称不能为空" });
  }

  return prisma.knowledgeBase.create({
    data: {
      name: body.name.trim(),
      description: body.description?.trim() ?? null,
    },
  });
});