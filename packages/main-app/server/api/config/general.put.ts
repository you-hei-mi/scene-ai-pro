import { prisma } from "../../utils/prisma";

export default defineEventHandler(async (event) => {
  const body = await readBody<Record<string, unknown>>(event);

  if (!body || typeof body !== "object") {
    throw createError({ statusCode: 400, message: "璇锋眰浣撳繀椤讳负 JSON 瀵硅薄" });
  }

  const results: Array<{ key: string; success: boolean }> = [];

  for (const [key, value] of Object.entries(body)) {
    // Map camelCase form field names to dotted config keys
    const configKey = "general." + key;
    const stringValue = String(value);

    try {
      await prisma.systemConfig.upsert({
        where: { key: configKey },
        update: { value: stringValue },
        create: {
          key: configKey,
          value: stringValue,
          description: `閫氱敤璁剧疆: ${key}`,
        },
      });
      results.push({ key, success: true });
    } catch {
      results.push({ key, success: false });
    }
  }

  return { results };
});
