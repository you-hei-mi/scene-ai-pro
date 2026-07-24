import { prisma } from "../../utils/prisma";
import { encryptAES } from "../../utils/crypto";

/**
 * 鏇存柊 AI 渚涘簲鍟? */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id")!;
  const body = await readBody<{
    name?: string;
    provider?: string;
    model?: string;
    apiBase?: string;
    apiKey?: string;
    description?: string;
    params?: string;
    enabled?: boolean;
    sortOrder?: number;
  }>(event);

  const provider = await prisma.aiProvider.findUnique({ where: { id } });
  if (!provider) {
    throw createError({ statusCode: 404, message: "渚涘簲鍟嗕笉瀛樺湪" });
  }

  const data: Record<string, unknown> = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.provider !== undefined) data.provider = body.provider;
  if (body.model !== undefined) data.model = body.model;
  if (body.apiBase !== undefined) data.apiBase = body.apiBase;
  if (body.apiKey !== undefined) data.apiKey = body.apiKey ? encryptAES(body.apiKey) : null;
  if (body.description !== undefined) data.description = body.description;
  if (body.params !== undefined) data.params = typeof body.params === "string" ? body.params : JSON.stringify(body.params);
  if (body.enabled !== undefined) data.enabled = body.enabled;
  if (body.sortOrder !== undefined) data.sortOrder = body.sortOrder;

  return prisma.aiProvider.update({ where: { id }, data });
});
