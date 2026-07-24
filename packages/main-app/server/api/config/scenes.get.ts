import { prisma } from "../../utils/prisma";

export default defineEventHandler(async () => {
  const pathConfig = await prisma.systemConfig.findUnique({
    where: { key: "scenes.storage.path" },
  });
  const prefixConfig = await prisma.systemConfig.findUnique({
    where: { key: "scenes.storage.urlPrefix" },
  });

  return {
    storagePath: pathConfig?.value ?? "./packages/main-app/public/scenes",
    urlPrefix: prefixConfig?.value ?? "/scenes",
  };
});
