/**
 * Nuxt 页面级认证中间件 — 未登录用户重定向至登录页
 */
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.client) {
    const token = localStorage.getItem("scene_ai_token")
    if (!token) {
      return navigateTo("/login")
    }
  }
})