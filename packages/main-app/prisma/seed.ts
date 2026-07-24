import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";

const prisma = new PrismaClient();

/**
 * SHA256 哈希，与 server/utils/crypto.ts 中 sha256 逻辑一致
 */
function sha256(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

/**
 * 解析 SCENE_GUEST_PERMISSIONS 环境变量为 action 数组
 */
function parseEnvGuestPermissions(): string[] {
  const raw = process.env.SCENE_GUEST_PERMISSIONS;
  if (!raw) return [];
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

async function main() {
  // ---- Roles ----
  const superAdminRole = await prisma.role.upsert({
    where: { name: "SuperAdmin" },
    update: {},
    create: { name: "SuperAdmin", description: "超级管理员，拥有全部权限", isSystem: true },
  });

  const operatorRole = await prisma.role.upsert({
    where: { name: "Operator" },
    update: {},
    create: { name: "Operator", description: "运营人员，可管理场景和Skill", isSystem: true },
  });

  const userRole = await prisma.role.upsert({
    where: { name: "User" },
    update: {},
    create: { name: "User", description: "普通用户，可使用已注册的AI功能", isSystem: true },
  });

  const auditorRole = await prisma.role.upsert({
    where: { name: "Auditor" },
    update: {},
    create: { name: "Auditor", description: "审计员，仅可查看审计日志", isSystem: true },
  });

  const guestRole = await prisma.role.upsert({
    where: { name: "Guest" },
    update: {},
    create: { name: "Guest", description: "游客角色，有限只读权限，供演示和快速体验", isSystem: true },
  });

  // ---- Permissions ----
  const permissions = [
    // SuperAdmin
    ...[
      "skill:create", "skill:delete", "skill:update", "skill:read",
      "scene:create", "scene:delete", "scene:update", "scene:read",
      "ai:provider:create", "ai:provider:delete", "ai:provider:update", "ai:provider:read",
      "rag:read", "rag:manage",
      "user:create", "user:delete", "user:update", "user:read", "user:manage",
      "token:generate", "token:revoke", "token:read",
      "role:manage",
      "config:read", "config:update",
      "audit:read",
      "system:manage"
    ].map((action) => ({
      roleId: superAdminRole.id, action, resource: action.split(":")[0], effect: "ALLOW",
    })),
    // Operator
    ...[
      "skill:create", "skill:delete", "skill:update", "skill:read",
      "scene:create", "scene:delete", "scene:update", "scene:read",
      "rag:read", "ai:provider:read",
      "user:read",
      "token:read",
      "config:read",
      "audit:read"
    ].map((action) => ({
      roleId: operatorRole.id, action, resource: action.split(":")[0], effect: "ALLOW",
    })),
    // User
    ...["skill:read", "scene:read", "rag:read", "ai:provider:read", "user:read"].map((action) => ({
      roleId: userRole.id, action, resource: action.split(":")[0], effect: "ALLOW",
    })),
    // Auditor
    ...["audit:read"].map((action) => ({
      roleId: auditorRole.id, action, resource: "audit", effect: "ALLOW",
    })),
    // Guest（默认 + 环境变量）
    ...["skill:read", "scene:read", "rag:read", "ai:provider:read", ...parseEnvGuestPermissions()].map((action) => ({
      roleId: guestRole.id, action, resource: action.split(":")[0], effect: "ALLOW",
    })),
  ];

  for (const perm of permissions) {
    await prisma.permission.upsert({
      where: { roleId_action_resource: { roleId: perm.roleId, action: perm.action, resource: perm.resource } },
      update: {}, create: perm,
    });
  }

  await prisma.systemConfig.upsert({
    where: { key: "scenes.storage.path" },
    update: {},
    create: { key: "scenes.storage.path", value: process.env.NODE_ENV === "production" ? "/app/public/scenes" : "./packages/main-app/public/scenes", description: "子应用静态资源物理存储根目录" },
  });

  await prisma.systemConfig.upsert({
    where: { key: "scenes.storage.urlPrefix" },
    update: {},
    create: { key: "scenes.storage.urlPrefix", value: "/scenes", description: "子应用静态资源访问URL前缀" },
  });

  const passwordHash = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@scene-ai.local" },
    update: {},
    create: { email: "admin@scene-ai.local", passwordHash, roleId: superAdminRole.id },
  });

  // Guest user with env-controlled token and permissions
  const guestToken = process.env.SCENE_GUEST_TOKEN ?? "guest-default-token-change-in-production";
  const guestTokenHash = sha256(guestToken);

  const guestUser = await prisma.user.upsert({
    where: { email: "guest@scene-ai.local" },
    update: {},
    create: { email: "guest@scene-ai.local", passwordHash: "", roleId: guestRole.id },
  });

  await prisma.offlineToken.upsert({
    where: { tokenHash: guestTokenHash },
    update: { revokedAt: null, expiresAt: null },
    create: { userId: guestUser.id, tokenHash: guestTokenHash, expiresAt: null },
  });

  // ---- AI Providers ----
  const existingAiProviders = await prisma.aiProvider.count({ where: { type: "BUILTIN" } });
  if (existingAiProviders === 0) {
    const aiProviders = [
      {
        name: "OpenAI GPT-4o-mini",
        type: "BUILTIN",
        provider: "openai",
        model: "gpt-4o-mini",
        apiBase: "https://api.openai.com/v1",
        apiKey: "",
        description: "OpenAI 官方 GPT-4o-mini 模型，高性价比",
        isDefault: true,
        enabled: false,
        sortOrder: 100,
      },
      {
        name: "本地 Ollama - qwen2.5",
        type: "BUILTIN",
        provider: "ollama",
        model: "qwen2.5:latest",
        apiBase: "http://localhost:11434/v1",
        apiKey: "",
        description: "本地 Ollama 部署的通义千问2.5，离线可用",
        isDefault: false,
        enabled: false,
        sortOrder: 90,
      },
      {
        name: "本地 Ollama - llama3",
        type: "BUILTIN",
        provider: "ollama",
        model: "llama3:latest",
        apiBase: "http://localhost:11434/v1",
        apiKey: "",
        description: "本地 Ollama 部署的 LLaMA3，离线可用",
        isDefault: false,
        enabled: false,
        sortOrder: 80,
      },
      {
        name: "Azure OpenAI - gpt-4o",
        type: "BUILTIN",
        provider: "azure",
        model: "gpt-4o",
        apiBase: "https://YOUR_RESOURCE.openai.azure.com",
        apiKey: "",
        description: "Azure OpenAI 服务，企业级部署",
        isDefault: false,
        enabled: false,
        sortOrder: 70,
      },
    ];
    await prisma.aiProvider.createMany({ data: aiProviders });
    console.log(`[Seed] AI Providers seeded: ${aiProviders.length}`);
  } else {
    console.log(`[Seed] AI Providers already exist: ${existingAiProviders} built-in`);
  }

  console.log(`[Seed] Guest token hash: ${guestTokenHash}`);
  console.log(`[Seed] Guest token raw:  ${guestToken}`);
  console.log(`[Seed] Guest env permissions: ${process.env.SCENE_GUEST_PERMISSIONS || "(默认)"}`);
  console.log("Seed completed successfully.");
}

main()
  .catch((e) => { console.error("Seed failed:", e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
