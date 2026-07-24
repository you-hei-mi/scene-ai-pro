import { prisma } from "~/server/utils/prisma";

/**
 * 启用/禁用指定 Skill
 * PUT /api/skills/:id/toggle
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

  const updated = await prisma.skill.update({
    where: { id: skillId },
    data: { enabled: !existing.enabled },
  });

  return {
    success: true,
    enabled: updated.enabled,
    message: updated.enabled ? "Skill已启用" : "Skill已禁用",
  };
});