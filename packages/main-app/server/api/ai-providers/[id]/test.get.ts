/**
 * 测试 AI 供应商端点连通性
 * GET /api/ai-providers/:id/test
 */
import { prisma } from "../../../utils/prisma"

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id")!

  const provider = await prisma.aiProvider.findUnique({
    where: { id },
    select: { id: true, name: true, apiBase: true, model: true },
  })

  if (!provider) {
    throw createError({ statusCode: 404, message: "供应商不存在" })
  }

  const start = Date.now()
  let online = false
  let latencyMs = 0
  let errorMsg = ""

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)
    const res = await fetch(provider.apiBase + "/models", {
      method: "HEAD",
      signal: controller.signal,
    }).catch(() =>
      fetch(provider.apiBase, { method: "HEAD", signal: controller.signal })
    )
    clearTimeout(timeout)
    online = res.ok || res.status < 500
    latencyMs = Date.now() - start
    if (!online) errorMsg = "HTTP " + res.status
  } catch (e: unknown) {
    latencyMs = Date.now() - start
    errorMsg = e instanceof Error ? e.message : String(e)
  }

  return {
    providerId: provider.id,
    providerName: provider.name,
    endpoint: provider.apiBase,
    online,
    latencyMs,
    error: errorMsg || undefined,
    testedAt: new Date().toISOString(),
  }
})
