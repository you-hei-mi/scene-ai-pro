import { prisma } from "../../utils/prisma";

/**
 * 重新排序 AI 供应商（批量设置 sortOrder）
 * Body: { ids: string[] } — 按期望顺序排列的 ID 数组
 */
export default defineEventHandler(async (event) => {
  const body = await readBody<{ ids: string[] }>(event);

  if (!body.ids || !Array.isArray(body.ids)) {
    throw createError({ statusCode: 400, message: "ids 为必填数组" });
  }

  const updates = body.ids.map((id: string, index: number) =>
    prisma.aiProvider.update({
      where: { id },
      data: { sortOrder: body.ids.length - index },
    })
  );

  await prisma.$transaction(updates);
  return { success: true };
});
