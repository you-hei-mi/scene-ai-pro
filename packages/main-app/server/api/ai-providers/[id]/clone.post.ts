/**
 * 复制 AI 供应商（克隆现有供应商所有字段，生成新 ID）
 * POST /api/ai-providers/:id/clone
 */
import { prisma } from "../../../utils/prisma";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id")!;

  const provider = await prisma.aiProvider.findUnique({ where: { id } });
  if (!provider) {
    throw createError({ statusCode: 404, message: "供应商不存在" });
  }

  return prisma.aiProvider.create({
    data: {
      name: `${provider.name} (副本)`,
      type: "CUSTOM",             // 副本始终为 CUSTOM 类型
      provider: provider.provider,
      model: provider.model,
      apiBase: provider.apiBase,
      apiKey: provider.apiKey,    // 保留原始加密 Key
      description: provider.description,
      params: provider.params,
      enabled: provider.enabled,
      isDefault: false,           // 副本不设为默认
      sortOrder: 0,               // 副本放到列表末尾
    },
  });
});
