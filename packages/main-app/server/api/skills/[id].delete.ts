import { prisma } from "~/server/utils/prisma";

/**
 * 删除指定 Skill
 * DELETE /api/skills/:id
 */
export default defineEventHandler(async (event) => {
  const skillId = getRouterParam(event, "id");
  if (!skillId) {
    throw createError({ statusCode: 400, message: "缺少Skill ID" });
  }

  const existing = await prisma.skill.findUnique({
    where: { id: skillId },
  });
  if (!existing) {
    throw createError({ statusCode: 404, message: "Skill不存在" });
  }

  await prisma.skill.delete({ where: { id: skillId } });

  return { success: true, message: "Skill已删除" };
});