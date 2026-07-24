import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import ui from "@nuxt/ui/vite";
import { resolve } from "pathe";

export default defineConfig({
  plugins: [
    vue(),
    ui(),
  ],
  build: {
    lib: {
      entry: resolve(__dirname, "src/entry.ts"),
      name: "SubApp",
      formats: ["es"],
      fileName: () => "sub-app-template.es.js",
    },
    rollupOptions: {
      external: ["vue", "@nuxt/ui", /^@nuxt\/ui\/.*/],
      output: {
        globals: {
          vue: "Vue",
        },
      },
    },
    outDir: "dist",
    emptyOutDir: true,
  },
});
