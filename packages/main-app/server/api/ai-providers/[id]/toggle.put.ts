import { prisma } from "../../../utils/prisma";

/**
 * 切换 AI 供应商启用/禁用状态
 */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id")!;

  const provider = await prisma.aiProvider.findUnique({ where: { id } });
  if (!provider) {
    throw createError({ statusCode: 404, message: "供应商不存在" });
  }

  return prisma.aiProvider.update({
    where: { id },
    data: { enabled: !provider.enabled },
  });
});
