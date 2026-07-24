/**
 * 客户端认证插件
 * 应用启动时从 localStorage 恢复 Token，确保页面刷新后认证状态不丢失
 */
export default defineNuxtPlugin(() => {
  const { loadStoredToken } = useAuth();
  loadStoredToken();
});
