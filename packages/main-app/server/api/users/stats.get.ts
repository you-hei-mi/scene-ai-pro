/**
 * 用户总数统计
 * GET /api/users/stats
 */
import { prisma } from "../../utils/prisma";

export default defineEventHandler(async () => {
  const count = await prisma.user.count();
  return { totalUsers: count };
});
