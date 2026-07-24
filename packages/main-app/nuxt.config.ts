// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },

  runtimeConfig: {
    // 服务端宾客 Token（.env SCENE_GUEST_TOKEN），不暴露给客户端
    guestToken: import.meta.env.SCENE_GUEST_TOKEN ?? "guest-default-token-change-in-production",
  },

  telemetry: false, // 关闭遥测

  modules: ["@nuxt/ui"],

  /** Nuxt UI v4 配置 */
  ui: {
    fonts: false, // 禁用 Google Fonts，离线环境不需要外部字体
  },

  colorMode: {
    preference: "system",
    fallback: "light",
  },

  css: ["~/assets/css/main.css"],

  nitro: {
    experimental: {
      openAPI: true,
    },
  },

  routeRules: {
    "/scene-api/**": {
      proxy: { to: "http://localhost:8000/**" },
    },
    "/**": {
      headers: {
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "X-XSS-Protection": "1; mode=block",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
      },
    },
  },

  compatibilityDate: "2025-07-18",
});
