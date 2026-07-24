/**
 * sub-app-rag-viewer 入口 — RAG 知识库检索演示子应用
 * 导出 mount / unmount 函数，由主应用 SceneContainer 动态调用
 */
import { createApp, type App, type Component } from "vue";
import AppComponent from "./App.vue";

let app: App | null = null;

export async function mount(
  el: string | Element,
  props?: Record<string, unknown>
): Promise<void> {
  if (app) {
    app.unmount();
  }

  app = createApp(AppComponent as Component, props);
  const container = typeof el === "string" ? document.querySelector(el) : el;
  if (!container) {
    throw new Error(`[SubApp RAG Viewer] mount target not found: ${el}`);
  }
  app.mount(container);
}

export function unmount(): void {
  if (app) {
    app.unmount();
    app = null;
  }
}
