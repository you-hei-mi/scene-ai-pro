export default defineEventHandler(async (event) => {
  // 仅拦截 API 路由（页面路由无需权限校验）
  const path = event.path;
  if (!path.startsWith("/api/")) return;

  const user = event.context.user;
  if (!user) {
    // Auth middleware 已跳过此路由（公开路由），权限中间件无需检查
    return;
  }

  // Map API paths to required permissions
  const method = event.method;

  const required = getRequiredPermission(path, method);
  if (!required) return; // No permission check needed

  const hasPermission = user.role.permissions.some(
    (p: { action: string; resource: string; effect: string }) =>
      p.action === required.action &&
      p.resource === required.resource &&
      p.effect === "ALLOW"
  );

  if (!hasPermission) {
    throw createError({ statusCode: 403, message: `缺少权限: ${required.action}` });
  }
});

const permissionMap: Record<string, Record<string, { action: string; resource: string }>> = {
  "/api/skills": {
    POST: { action: "skill:create", resource: "skill" },
    DELETE: { action: "skill:delete", resource: "skill" },
    PATCH: { action: "skill:update", resource: "skill" },
  },
  "/api/scenes": {
    POST: { action: "scene:create", resource: "scene" },
    DELETE: { action: "scene:delete", resource: "scene" },
  },
  "/api/knowledge-base": {
    POST: { action: "kb:create", resource: "knowledge-base" },
    DELETE: { action: "kb:delete", resource: "knowledge-base" },
  },
  "/api/users": {
    GET: { action: "user:read", resource: "user" },
    POST: { action: "user:create", resource: "user" },
  },
  "/api/ai-providers": {
    POST: { action: "ai:provider:create", resource: "ai" },
    PUT: { action: "ai:provider:update", resource: "ai" },
    DELETE: { action: "ai:provider:delete", resource: "ai" },
    PATCH: { action: "ai:provider:update", resource: "ai" },
  },
  "/api/token/generate": {
    POST: { action: "token:generate", resource: "token" },
  },
  "/api/token/revoke": {
    DELETE: { action: "token:revoke", resource: "token" },
  },
  "/api/token/list": {
    GET: { action: "token:read", resource: "token" },
  },
  "/api/config/scenes": {
    PUT: { action: "config:update", resource: "config" },
  },
  "/api/audit": {
    GET: { action: "audit:read", resource: "audit" },
  },
};

function getRequiredPermission(
  path: string,
  method: string
): { action: string; resource: string } | null {
  for (const [prefix, methods] of Object.entries(permissionMap)) {
    if (path.startsWith(prefix) && methods[method]) {
      return methods[method];
    }
  }
  return null;
}