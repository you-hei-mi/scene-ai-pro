<script setup lang="ts">
/**
 * 登录页面
 * 支持邮箱密码登录和游客模式快速体验
 */
const { login, loginAsGuest, isAuthenticated, loading } = useAuth();

definePageMeta({ layout: false });

const email = ref("");
const password = ref("");
const error = ref("");
const mode = ref<"login" | "guest">("login");

if (isAuthenticated.value) {
  navigateTo("/");
}

async function handleLogin() {
  if (!email.value || !password.value) {
    error.value = "请输入邮箱和密码";
    return;
  }
  error.value = "";
  try {
    await login(email.value, password.value);
    navigateTo("/");
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : "登录失败，请检查凭据";
  }
}

async function handleGuestLogin() {
  error.value = "";
  try {
    await loginAsGuest();
    navigateTo("/");
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : "游客登录失败";
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
    <div class="w-full max-w-md">
      <!-- Logo -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Scene AI</h1>
        <p class="mt-2 text-gray-500 dark:text-gray-400">私有化场景AI应用平台</p>
      </div>

      <!-- 模式切换 -->
      <!-- 骨架屏加载态 -->
      <div v-if="loading" class="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 space-y-4" role="status" aria-label="登录加载中">
        <USkeleton class="h-12 w-full" aria-hidden="true" />
        <USkeleton class="h-12 w-full" aria-hidden="true" />
        <USkeleton class="h-12 w-full" aria-hidden="true" />
      </div>
      <div v-else class="flex mb-6 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
          <button
            class="flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors"
            :class="mode === 'login' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500'"
            @click="mode = 'login'"
          >
            账号登录
          </button>
          <button
            class="flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors"
            :class="mode === 'guest' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500'"
            @click="mode = 'guest'"
          >
            游客体验
          </button>
      </div>

      <!-- 账号登录表单 -->
      <div v-if="mode === 'login'" class="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
        <form @submit.prevent="handleLogin" class="space-y-4">
          <UFormGroup label="邮箱" required>
            <UInput
              v-model="email"
              type="email"
              placeholder="admin@scene-ai.local"
              size="lg"
              :disabled="loading"
              aria-label="邮箱地址"
            />
          </UFormGroup>
          <UFormGroup label="密码" required>
            <UInput
              v-model="password"
              type="password"
              placeholder="输入密码"
              size="lg"
              :disabled="loading"
              aria-label="密码"
            />
          </UFormGroup>

          <!-- 错误消息 -->
          <div
            v-if="error"
            role="alert"
            class="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 rounded-lg p-3"
          >
            {{ error }}
          </div>

          <UButton
            type="submit"
            block
            size="lg"
            :loading="loading"
            :disabled="loading"
          >
            登录
          </UButton>
        </form>
        <p class="mt-4 text-xs text-center text-gray-400">
          默认账号: admin@scene-ai.local / admin123
        </p>
      </div>

      <!-- 游客模式 -->
      <div v-if="mode === 'guest'" class="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 text-center">
        <UIcon name="i-lucide-user" class="size-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
        <p class="text-gray-500 dark:text-gray-400 mb-6">
          使用预设权限快速体验平台功能<br>权限可通过 <code class="text-xs bg-gray-100 dark:bg-gray-800 px-1 rounded">SCENE_GUEST_PERMISSIONS</code> 配置
        </p>
        <div
          v-if="error"
          role="alert"
          class="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 rounded-lg p-3 mb-4"
        >
          {{ error }}
        </div>
        <UButton
          block
          size="lg"
          variant="soft"
          :loading="loading"
          :disabled="loading"
          @click="handleGuestLogin"
        >
          一键体验
        </UButton>
      </div>
    </div>
  </div>
</template>
