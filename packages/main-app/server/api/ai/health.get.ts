/**
 * AI ??????
 * SCENE_AI_ENGINE_MODE=real ??? Python ??? /health ???????? /?
 */
export default defineEventHandler(async () => {
  const engineMode = process.env.SCENE_AI_ENGINE_MODE ?? "mock";
  if (engineMode === "real") {
    const engineUrl = process.env.SCENE_AI_ENGINE_URL ?? "http://localhost:8000";
    try {
      const resp = await fetch(`${engineUrl}/health`);
      if (resp.ok) return resp.json();
      return { status: "error", engine: "real", message: `??????? ${resp.status}` };
    } catch {
      return { status: "error", engine: "real", message: "???? AI ??" };
    }
  }
  return {
    status: "ok",
    engine: "mock",
    version: "0.1.0",
    models: ["gpt-4o-mini", "gpt-4o"],
    vectorStore: "chromadb-mock",
    uptime: process.uptime(),
  };
});
