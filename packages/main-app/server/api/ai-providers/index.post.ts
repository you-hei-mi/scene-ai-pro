import { prisma } from "../../utils/prisma";
import { encryptAES } from "../../utils/crypto";

/**
 * 创建自定义 AI 供应商（type 固定为 CUSTOM）
 */
export default defineEventHandler(async (event) => {
  const body = await readBody<{
    name: string;
    provider: string;
    model: string;
    apiBase: string;
    apiKey?: string;
    description?: string;
    params?: string;
    enabled?: boolean;
    sortOrder?: number;
  }>(event);

  if (!body.name || !body.provider || !body.model || !body.apiBase) {
    throw createError({ statusCode: 400, message: "name、provider、model、apiBase 为必填项" });
  }

  return prisma.aiProvider.create({
    data: {
      name: body.name,
      type: "CUSTOM",
      provider: body.provider,
      model: body.model,
      apiBase: body.apiBase,
      apiKey: body.apiKey ? encryptAES(body.apiKey) : null,
      description: body.description ?? "",
      params: typeof body.params === "string" ? body.params : JSON.stringify(body.params ?? {}),
      enabled: body.enabled ?? true,
      sortOrder: body.sortOrder ?? 0,
    },
  });
});

