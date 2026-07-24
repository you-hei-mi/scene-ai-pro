import type { ISubApp } from "@scene-ai/shared-types";

interface SceneAIAPI {
  chat: (message: string) => Promise<string>;
  rag: (query: string, knowledgeBaseId: string) => Promise<unknown>;
  getUser: () => { id: string; email: string } | null;
  can: (action: string, resource?: string) => boolean;
}

export function useSceneApp() {
  const app = ref<ISubApp | null>(null);

  function exposeAPI(api: Partial<SceneAIAPI>) {
    if (import.meta.client) {
      (window as Record<string, unknown>).__SCENE_AI__ = {
        ...((window as Record<string, unknown>).__SCENE_AI__ as object ?? {}),
        ...api,
      };
    }
  }

  const sceneAPI = computed<SceneAIAPI | null>(() => {
    if (import.meta.client) {
      return (window as Record<string, unknown>).__SCENE_AI__ as SceneAIAPI ?? null;
    }
    return null;
  });

  return { app, exposeAPI, sceneAPI };
}
