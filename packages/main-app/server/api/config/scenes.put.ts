import { prisma } from "../../utils/prisma";
import { pathService } from "../../services/PathService";

export default defineEventHandler(async (event) => {
  const user = event.context.user;
  if (!user || user.role?.name !== "SuperAdmin") {
    throw createError({ statusCode: 403, message: "仅 SuperAdmin 可修改存储配置" });
  }

  const body = await readBody<{ storagePath?: string; urlPrefix?: string }>(event);

  if (body.storagePath) {
    if (!pathService.validatePath(body.storagePath)) {
      throw createError({ statusCode: 400, message: "存储路径包含非法字符" });
    }
    await prisma.systemConfig.upsert({
      where: { key: "scenes.storage.path" },
      update: { value: body.storagePath, updatedBy: user.id },
      create: { key: "scenes.storage.path", value: body.storagePath, updatedBy: user.id },
    });
  }

  if (body.urlPrefix) {
    await prisma.systemConfig.upsert({
      where: { key: "scenes.storage.urlPrefix" },
      update: { value: body.urlPrefix, updatedBy: user.id },
      create: { key: "scenes.storage.urlPrefix", value: body.urlPrefix, updatedBy: user.id },
    });
  }

  await pathService.refresh();

  return { success: true };
});
