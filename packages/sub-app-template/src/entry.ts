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
    throw new Error(`[SubApp] mount target not found: ${el}`);
  }
  app.mount(container);
}

export function unmount(): void {
  if (app) {
    app.unmount();
    app = null;
  }
}
