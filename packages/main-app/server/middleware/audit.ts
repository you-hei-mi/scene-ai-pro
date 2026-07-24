import { prisma } from "../utils/prisma";
import { logger } from "../utils/logger";

export default defineEventHandler((event) => {
  const start = Date.now();

  // Skip logging for health / static / devtool endpoints
  if (
    event.path === "/api/ai/health" ||
    event.path.startsWith("/__")
  ) {
    return;
  }

  // Register a finish listener that fires AFTER the handler completes.
  // We do NOT await here — the middleware must return synchronously
  // so the actual route handler can execute.
  event.node.res.on("finish", async () => {
    const durationMs = Date.now() - start;
    const statusCode = event.node.res.statusCode;
    const user = event.context.user;

    // 匿名请求跳过审计记录（无有效 userId 关联外键）
    if (!user) return;

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: `${event.method} ${event.path}`,
        resourceId: (event.context.params?.id as string) ?? undefined,
        durationMs,
        ip: getRequestIP(event),
        userAgent: getHeader(event, "user-agent") ?? undefined,
        statusCode,
      },
    }).catch((err) => {
      logger.warn("audit", "审计日志写入失败（外键约束或连接异常）", {
        userId: user.id,
        action: `${event.method} ${event.path}`,
        statusCode,
        error: String(err),
      });
    });
  });
});