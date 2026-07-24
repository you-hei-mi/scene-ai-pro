import { prisma } from "../../utils/prisma";

/**
 * 获取所有 AI 供应商列表，按 sortOrder 降序排列
 */
export default defineEventHandler(async () => {
  return prisma.aiProvider.findMany({
    orderBy: { sortOrder: "desc" },
    select: {
      id: true,
      name: true,
      type: true,
      provider: true,
      model: true,
      apiBase: true,
      description: true,
      params: true,
      isDefault: true,
      enabled: true,
      sortOrder: true,
      createdAt: true,
      updatedAt: true,
    },
  });
});
