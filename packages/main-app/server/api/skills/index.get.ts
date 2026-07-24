import { prisma } from "../../utils/prisma";

export default defineEventHandler(async () => {
  return prisma.skill.findMany({
    orderBy: { priority: "desc" },
  });
});
