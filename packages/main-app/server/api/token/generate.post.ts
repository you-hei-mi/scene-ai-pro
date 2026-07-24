import { generateToken, sha256 } from "../../utils/crypto";
import { prisma } from "../../utils/prisma";

export default defineEventHandler(async (event) => {
  const body = await readBody<{ userId: string; expiresInDays?: number }>(event);

  if (!body.userId) {
    throw createError({ statusCode: 400, message: "userId 为必填项" });
  }

  const rawToken = generateToken(64);
  const tokenHash = sha256(rawToken);

  const expiresAt = body.expiresInDays
    ? new Date(Date.now() + body.expiresInDays * 24 * 60 * 60 * 1000)
    : null;

  await prisma.offlineToken.create({
    data: {
      userId: body.userId,
      tokenHash,
      expiresAt,
    },
  });

  return {
    token: rawToken,
    message: "请立即复制保存，关闭后将无法再次查看此 Token",
  };
});
