import { prisma } from "~/server/utils/prisma";
import { pathService } from "~/server/services/PathService";

/**
 * 删除指定场景（子应用）
 * DELETE /api/scenes/:id
 */
export default defineEventHandler(async (event) => {
  const sceneId = getRouterParam(event, "id");
  if (!sceneId) {
    throw createError({ statusCode: 400, message: "缺少场景ID" });
  }

  const existing = await prisma.subApp.findUnique({
    where: { id: sceneId },
  });
  if (!existing) {
    throw createError({ statusCode: 404, message: "场景不存在" });
  }

  try {
    await pathService.deleteScene(existing.sceneId);
  } catch {
    // 物理文件删除失败不阻塞数据库操作
  }

  await prisma.subApp.delete({ where: { id: sceneId } });

  return { success: true, message: "场景已删除" };
});
