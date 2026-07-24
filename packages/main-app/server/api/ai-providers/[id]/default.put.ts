import { prisma } from "../../../utils/prisma";

/**
 * 设为默认 AI 供应商（先清除所有默认标记，再将目标设为默认）
 */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id")!;

  const provider = await prisma.aiProvider.findUnique({ where: { id } });
  if (!provider) {
    throw createError({ statusCode: 404, message: "供应商不存在" });
  }

  // 先清除所有默认标记
  await prisma.aiProvider.updateMany({
    where: { isDefault: true },
    data: { isDefault: false },
  });

  // 设置目标为默认
  return prisma.aiProvider.update({
    where: { id },
    data: { isDefault: true },
  });
});
