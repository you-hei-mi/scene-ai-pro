import { prisma } from "../../utils/prisma";

export default defineEventHandler(async (event) => {
  const body = await readBody<{
    name: string;
    operationId: string;
    description?: string;
    schema: unknown;
    priority?: number;
  }>(event);

  if (!body.name || !body.operationId) {
    throw createError({ statusCode: 400, message: "name 和 operationId 为必填项" });
  }

  const existing = await prisma.skill.findUnique({
    where: { operationId: body.operationId },
  });
  if (existing) {
    throw createError({
      statusCode: 409,
      message: `operationId "${body.operationId}" 已存在`,
    });
  }

  const user = event.context.user;

  return prisma.skill.create({
    data: {
      name: body.name,
      operationId: body.operationId,
      description: body.description,
      schema: typeof body.schema === "string" ? body.schema : JSON.stringify(body.schema ?? {}),
      priority: body.priority ?? 0,
      createdBy: user?.id ?? "system",
    },
  });
});
