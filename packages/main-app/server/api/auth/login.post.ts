import { verifyPassword, generateToken, sha256 } from "../../utils/crypto";
import { prisma } from "../../utils/prisma";

export default defineEventHandler(async (event) => {
  const body = await readBody<{ email: string; password: string }>(event);

  if (!body.email || !body.password) {
    throw createError({ statusCode: 400, message: "邮箱和密码为必填项" });
  }

  const user = await prisma.user.findUnique({
    where: { email: body.email },
    include: {
      role: {
        include: { permissions: true },
      },
    },
  });

  if (!user) {
    throw createError({ statusCode: 401, message: "邮箱或密码错误" });
  }

  const valid = await verifyPassword(body.password, user.passwordHash);
  if (!valid) {
    throw createError({ statusCode: 401, message: "邮箱或密码错误" });
  }

  // Return user info (no password hash)
  const { passwordHash, ...safeUser } = user;

  // 登录时自动生成离线 Token
  const rawToken = generateToken(64);
  const tokenHash = sha256(rawToken);
  await prisma.offlineToken.create({
    data: { userId: user.id, tokenHash },
  });

  return {
    user: {
      id: safeUser.id,
      email: safeUser.email,
      role: user.role.name,
      roleId: safeUser.roleId,
    },
    token: rawToken,
  };
});