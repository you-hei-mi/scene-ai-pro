import { sha256 } from "../../utils/crypto";
import { prisma } from "../../utils/prisma";

/** 解析 SCENE_GUEST_PERMISSIONS 环境变量为权限对象数组 */
function parseGuestPermissions(envValue?: string) {
  if (!envValue) return [];
  return envValue.split(",").map((s) => s.trim()).filter(Boolean).map((action) => ({
    action,
    resource: action.split(":")[0],
    effect: "ALLOW",
  }));
}

export default defineEventHandler(async (event) => {
  // 服务端读取预设宾客 Token
  const guestToken = process.env.SCENE_GUEST_TOKEN ?? "guest-default-token-change-in-production";
  const tokenHash = sha256(guestToken);

  // 查找宾客 Token
  const offlineToken = await prisma.offlineToken.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          role: {
            include: { permissions: true },
          },
        },
      },
    },
  });

  if (!offlineToken) {
    throw createError({
      statusCode: 500,
      message: "宾客账号未配置。请运行 pnpm prisma:seed 初始化宾客用户",
    });
  }

  if (offlineToken.revokedAt) {
    throw createError({ statusCode: 401, message: "宾客 Token 已失效" });
  }

  if (offlineToken.expiresAt && offlineToken.expiresAt < new Date()) {
    throw createError({ statusCode: 401, message: "宾客 Token 已过期" });
  }

  // 更新最后使用时间
  await prisma.offlineToken.update({
    where: { id: offlineToken.id },
    data: { lastUsedAt: new Date() },
  });

  // 合并 DB 权限 + 环境变量权限，用于运行时动态控制游客权限
  const dbPermissions = offlineToken.user.role.permissions.map((p) => ({
    action: p.action,
    resource: p.resource,
    effect: p.effect,
  }));
  const envPermissions = parseGuestPermissions(process.env.SCENE_GUEST_PERMISSIONS);
  const mergedPermissions = [
    ...dbPermissions,
    ...envPermissions.filter((ep) => !dbPermissions.some((dp) => dp.action === ep.action)),
  ];

  return {
    user: {
      id: offlineToken.user.id,
      email: offlineToken.user.email,
      roleId: offlineToken.user.roleId,
      role: offlineToken.user.role.name,
      permissions: mergedPermissions,
    },
    token: guestToken,
  };
});