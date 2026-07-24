import { describe, it, expect, beforeAll } from "vitest";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

describe("Prisma Seed Validation", () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  it("should have 4 system roles", async () => {
    const roles = await prisma.role.findMany({
      where: { isSystem: true },
    });
    expect(roles).toHaveLength(4);

    const roleNames = roles.map((r) => r.name).sort();
    expect(roleNames).toEqual(["Auditor", "Operator", "SuperAdmin", "User"]);
  });

  it("should have default SuperAdmin user", async () => {
    const user = await prisma.user.findUnique({
      where: { email: "admin@scene-ai.local" },
      include: { role: true },
    });
    expect(user).toBeDefined();
    expect(user!.role.name).toBe("SuperAdmin");
    expect(user!.passwordHash).toBeTruthy();
  });

  it("should assign correct permissions to SuperAdmin role", async () => {
    const superAdminRole = await prisma.role.findUnique({
      where: { name: "SuperAdmin" },
      include: { permissions: true },
    });
    expect(superAdminRole).toBeDefined();

    const actions = superAdminRole!.permissions.map((p) => p.action);
    expect(actions).toContain("system:manage");
    expect(actions).toContain("audit:read");
    expect(actions).toContain("user:manage");
    expect(actions).toContain("skill:create");
  });

  it("should have correct permissions for Operator role", async () => {
    const operatorRole = await prisma.role.findUnique({
      where: { name: "Operator" },
      include: { permissions: true },
    });
    const actions = operatorRole!.permissions.map((p) => p.action);
    expect(actions).toContain("skill:create");
    expect(actions).toContain("scene:read");
    expect(actions).not.toContain("system:manage");
    expect(actions).not.toContain("user:manage");
  });

  it("should have correct permissions for User role", async () => {
    const userRole = await prisma.role.findUnique({
      where: { name: "User" },
      include: { permissions: true },
    });
    const actions = userRole!.permissions.map((p) => p.action);
    expect(actions).toContain("skill:read");
    expect(actions).toContain("scene:read");
    expect(actions).not.toContain("skill:create");
  });

  it("should have correct permissions for Auditor role", async () => {
    const auditorRole = await prisma.role.findUnique({
      where: { name: "Auditor" },
      include: { permissions: true },
    });
    const actions = auditorRole!.permissions.map((p) => p.action);
    expect(actions).toContain("audit:read");
    expect(actions).not.toContain("skill:create");
  });

  it("should have default system config entries", async () => {
    const pathConfig = await prisma.systemConfig.findUnique({
      where: { key: "scenes.storage.path" },
    });
    expect(pathConfig).toBeDefined();
    expect(pathConfig!.value).toBeTruthy();

    const prefixConfig = await prisma.systemConfig.findUnique({
      where: { key: "scenes.storage.urlPrefix" },
    });
    expect(prefixConfig).toBeDefined();
    expect(prefixConfig!.value).toBe("/scenes");
  });

  it("should have unique permission entries per role", async () => {
    const permissions = await prisma.permission.findMany({
      where: { role: { name: "SuperAdmin" } },
    });
    const unique = new Set(permissions.map((p) => `${p.action}:${p.resource}`));
    expect(unique.size).toBe(permissions.length);
  });
});
