import { prisma } from "../../utils/prisma";

/**
 * 删除 AI 供应商（仅允许删除 CUSTOM 类型，阻止删除 BUILTIN）
 */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id")!;

  const provider = await prisma.aiProvider.findUnique({ where: { id } });
  if (!provider) {
    throw createError({ statusCode: 404, message: "供应商不存在" });
  }
  if (provider.type === "BUILTIN") {
    throw createError({ statusCode: 403, message: "内置供应商不可删除，仅可禁用" });
  }

  await prisma.aiProvider.delete({ where: { id } });
  return { success: true };
});
