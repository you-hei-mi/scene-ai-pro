import { sha256 } from "../utils/crypto";
import { prisma } from "../utils/prisma";

export default defineEventHandler(async (event) => {
  const path = event.path;

  // 白名单路由：无需认证
  const publicRoutes = ["/api/auth/login", "/api/auth/guest", "/api/ai/health"];
  if (!path.startsWith("/api/") || publicRoutes.includes(path)) {
    return;
  }

  const authHeader = getHeader(event, "authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw createError({ statusCode: 401, message: "未提供有效的认证 Token" });
  }

  const token = authHeader.slice(7);
  const tokenHash = sha256(token);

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
    throw createError({ statusCode: 401, message: "Token 无效" });
  }

  if (offlineToken.revokedAt) {
    throw createError({ statusCode: 401, message: "Token 已吊销" });
  }

  if (offlineToken.expiresAt && offlineToken.expiresAt < new Date()) {
    throw createError({ statusCode: 401, message: "Token 已过期" });
  }

  // Update lastUsedAt
  await prisma.offlineToken.update({
    where: { id: offlineToken.id },
    data: { lastUsedAt: new Date() },
  });

  // 识别游客用户：如果 token 匹配 SCENE_GUEST_TOKEN，合并环境变量权限
  // 解决游客通过 API Token 调用时，权限中间件无法获取 SCENE_GUEST_PERMISSIONS 的问题
  const guestToken = process.env.SCENE_GUEST_TOKEN ?? "guest-default-token-change-in-production";
  if (token === guestToken) {
    const envPermissionsStr = process.env.SCENE_GUEST_PERMISSIONS ?? "";
    const envPermissions = envPermissionsStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((action) => ({
        action,
        resource: action.split(":")[0],
        effect: "ALLOW",
      }));
    // 合并到 role.permissions（仅追加不存在的权限，避免重复）
    offlineToken.user.role.permissions = [
      ...offlineToken.user.role.permissions,
      ...envPermissions.filter((ep) => !offlineToken.user.role.permissions.some((dp) => dp.action === ep.action)),
    ];
  }

  // Inject user into event context
  event.context.user = offlineToken.user;
  event.context.token = token;
});
