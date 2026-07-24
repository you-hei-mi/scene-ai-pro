import { prisma } from "../../utils/prisma";

export default defineEventHandler(async () => {
  const scenes = await prisma.subApp.findMany({
    orderBy: { createdAt: "desc" },
  });

  return scenes.map((s) => ({
    ...s,
    entryUrl: `/scenes/${s.sceneId}/${s.entryFile}`,
  }));
});
