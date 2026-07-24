/**
 * 文档上传 — 保存文件并调用 Python 引擎进行向量摄入
 * POST /api/knowledge-base/:id/documents
 */
import { prisma } from "../../../utils/prisma";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";

/** 上传存储目录 — 位于项目根 uploads 下 */
const UPLOAD_DIR = join(process.cwd(), "uploads", "documents");

/** 确保上传目录存在 */
function ensureUploadDir() {
  if (!existsSync(UPLOAD_DIR)) {
    return mkdir(UPLOAD_DIR, { recursive: true });
  }
  return Promise.resolve();
}

export default defineEventHandler(async (event) => {
  const kbId = getRouterParam(event, "id");
  if (!kbId) throw createError({ statusCode: 400, message: "缺少知识库 ID" });

  // 验证知识库存在
  const kb = await prisma.knowledgeBase.findUnique({ where: { id: kbId } });
  if (!kb) throw createError({ statusCode: 404, message: "知识库不存在" });

  // 解析 multipart 文件上传
  const formData = await readMultipartFormData(event);
  if (!formData || formData.length === 0) {
    throw createError({ statusCode: 400, message: "请选择文件" });
  }

  const file = formData[0];
  if (!file.filename) {
    throw createError({ statusCode: 400, message: "文件名为空" });
  }

  // 校验文件类型
  const ext = file.filename.split(".").pop()?.toLowerCase();
  const allowedExts = ["pdf", "docx", "md", "markdown", "txt"];
  if (!ext || !allowedExts.includes(ext)) {
    throw createError({ statusCode: 400, message: `不支持的文件类型: .${ext ?? "未知"}` });
  }

  // 保存文件到磁盘
  await ensureUploadDir();
  const timestamp = Date.now();
  const safeName = `${timestamp}_${file.filename}`;
  const filePath = join(UPLOAD_DIR, safeName);
  await writeFile(filePath, file.data);

  // 创建文档记录（状态 PENDING）
  const document = await prisma.document.create({
    data: {
      knowledgeBaseId: kbId,
      fileName: file.filename,
      filePath,
      status: "PENDING",
      chunkCount: 0,
    },
  });

  // 异步调用 Python 引擎进行向量摄入
  const engineUrl = process.env.SCENE_AI_ENGINE_URL ?? "http://localhost:8000";
  try {
    const fileContent = new TextDecoder().decode(file.data);
    const ingestResp = await fetch(`${engineUrl}/v1/rag/ingest`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        file_path: filePath,
        file_name: file.filename,
        kb_id: kbId,
        content: fileContent,
      }),
    });

    if (ingestResp.ok) {
      const ingestResult = await ingestResp.json() as { chunk_count?: number };
      await prisma.document.update({
        where: { id: document.id },
        data: {
          status: "READY",
          chunkCount: ingestResult.chunk_count ?? 0,
        },
      });
    } else {
      // 引擎摄入失败，标记状态但保留记录
      await prisma.document.update({
        where: { id: document.id },
        data: { status: "ERROR" },
      });
    }
  } catch {
    // 引擎不可达时标记为 ERROR，保留文件供重试
    await prisma.document.update({
      where: { id: document.id },
      data: { status: "ERROR" },
    });
  }

  return document;
});
