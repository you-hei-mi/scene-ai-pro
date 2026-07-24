// ---- User & Auth ----
export interface IUser {
  id: string;
  email: string;
  roleId: string;
  role?: IRole;
  createdAt: string;
  updatedAt: string;
}

export interface IRole {
  id: string;
  name: string;
  description?: string;
  isSystem: boolean;
  permissions?: IPermission[];
}

export interface IPermission {
  id: string;
  action: string;
  resource: string;
  effect: "ALLOW" | "DENY";
}

export interface IOfflineToken {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt?: string;
  lastUsedAt: string;
  revokedAt?: string;
  createdAt: string;
}

// ---- Skill ----
export interface ISkill {
  id: string;
  name: string;
  operationId: string;
  description?: string;
  schema: Record<string, unknown>;
  priority: number;
  enabled: boolean;
}

// ---- SubApp ----
export interface ISubApp {
  id: string;
  name: string;
  sceneId: string;
  status: "ACTIVE" | "INACTIVE";
  description?: string;
  entryFile: string;
  entryUrl?: string;
}

// ---- Audit ----
export interface IAuditLog {
  id: string;
  userId: string;
  userEmail?: string;
  action: string;
  resourceId?: string;
  durationMs?: number;
  ip?: string;
  statusCode: number;
  createdAt: string;
}

// ---- AI ----
export interface IChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface IChatRequest {
  messages: IChatMessage[];
  model?: string;
  stream?: boolean;
}

export interface IRagRequest {
  query: string;
  knowledgeBaseId: string;
  topK?: number;
}

export interface IRagResponse {
  answer: string;
  sources: Array<{ fileName: string; snippet: string; score?: number }>;
  error?: string;
}

// ---- 知识库 ----
export interface IKnowledgeBase {
  id: string;
  name: string;
  description?: string;
  documentCount?: number;
  createdAt: string;
}

export interface IDocument {
  id: string;
  knowledgeBaseId: string;
  fileName: string;
  filePath: string;
  status: "PENDING" | "PROCESSING" | "READY" | "ERROR";
  chunkCount: number;
  createdAt: string;
  updatedAt: string;
}

// ---- AI 供应商 ----
export interface IAiProvider {
  id: string;
  name: string;
  type: "BUILTIN" | "CUSTOM";
  provider: string;
  model: string;
  apiBase: string;
  apiKey?: string;
  description?: string;
  params?: string;
  isDefault: boolean;
  enabled: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
