import { prisma } from "~/server/utils/prisma";

/**
 * ??????????
 * POST /api/scenes
 */
export default defineEventHandler(async (event) => {
  const body = await readBody<{
    name: string;
    description?: string;
    entryFile?: string;
  }>(event);

  if (!body.name) {
    throw createError({ statusCode: 400, message: "????????" });
  }

  const sceneId = body.name
    .toLowerCase()
    .replace(/[^a-z0-9一-鿿]+/g, "-")
    .replace(/^-|-$/g, "")
    + "-" + Date.now().toString(36);

  return prisma.subApp.create({
    data: {
      name: body.name,
      sceneId,
      description: body.description,
      entryFile: body.entryFile || "index.es.js",
    },
  });
});
