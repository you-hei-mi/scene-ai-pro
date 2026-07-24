import { prisma } from "../../utils/prisma";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const tokenId = query.id as string;

  if (!tokenId) {
    throw createError({ statusCode: 400, message: "缺少 Token ID" });
  }

  const token = await prisma.offlineToken.findUnique({
    where: { id: tokenId },
  });

  if (!token) {
    throw createError({ statusCode: 404, message: "Token 不存在" });
  }

  await prisma.offlineToken.update({
    where: { id: tokenId },
    data: { revokedAt: new Date() },
  });

  return { success: true, message: "Token 已吊销" };
});
