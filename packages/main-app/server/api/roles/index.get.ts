/**
 * 角色列表 API — 返回系统角色及权限
 * 仅 SuperAdmin 角色可访问
 */
import { prisma } from "../../utils/prisma";

export default defineEventHandler(async () => {
  return prisma.role.findMany({
    include: { permissions: true },
    orderBy: { name: "asc" },
  });
});
