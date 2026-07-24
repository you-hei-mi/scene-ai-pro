<script setup lang="ts">
/**
 * 子应用动态加载容器
 * 动态 import() 加载子应用 .es.js，骨架屏加载态、错误边界 + 重试按钮
 * 切换前调用旧实例 unmount() 防止内存泄漏
 */
const props = defineProps<{
  source: string;       // 子应用 .es.js URL
  sceneName?: string;   // 场景名称（加载态展示）
  props?: Record<string, unknown>;  // 传递给子应用的 props
}>();

interface SubAppInstance {
  mount: (el: HTMLElement, props: Record<string, unknown>) => void;
  unmount: () => void;
}

const containerRef = ref<HTMLDivElement>();
const loading = ref(true);
const error = ref("");
let appInstance: SubAppInstance | null = null;

async function loadApp() {
  if (!props.source) {
    error.value = "未指定子应用源文件";
    loading.value = false;
    return;
  }

  loading.value = true;
  error.value = "";

  try {
    // 卸载旧实例
    if (appInstance) {
      appInstance.unmount();
      appInstance = null;
    }

    // 动态加载子应用
    const mod = await import(/* @vite-ignore */ props.source);
    const module = mod.default ?? mod;

    appInstance = {
      mount: module.mount ?? (() => {}),
      unmount: module.unmount ?? (() => {}),
    };

    if (containerRef.value) {
      // 清空容器
      containerRef.value.innerHTML = "";
      appInstance.mount(containerRef.value, props.props ?? {});
    }
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : "子应用加载失败";
    console.error("[SceneContainer] 加载失败:", e);
  } finally {
    loading.value = false;
  }
}

onMounted(loadApp);
watch(() => props.source, loadApp);

onUnmounted(() => {
  if (appInstance) {
    appInstance.unmount();
    appInstance = null;
  }
});
</script>

<template>
  <div class="relative min-h-[200px]">
    <!-- 加载态 -->
    <div
      v-if="loading"
      role="status"
      aria-label="子应用加载中"
      class="flex flex-col items-center justify-center py-12"
    >
      <UIcon name="i-lucide-loader-2" class="size-8 text-primary-500 animate-spin mb-3" />
      <span class="text-sm text-gray-500">{{ sceneName ? `正在加载「${sceneName}」...` : "加载中..." }}</span>
    </div>

    <!-- 错误态 -->
    <div
      v-else-if="error"
      role="alert"
      aria-live="assertive"
      class="flex flex-col items-center justify-center py-12 text-center"
    >
      <UIcon name="i-lucide-alert-triangle" class="size-10 text-red-500 mb-3" />
      <p class="text-sm text-red-600 dark:text-red-400 mb-4 max-w-md">{{ error }}</p>
      <UButton
        variant="soft"
        color="error"
        icon="i-lucide-refresh-cw"
        aria-label="重试加载子应用"
        @click="loadApp"
      >
        重试
      </UButton>
    </div>

    <!-- 子应用挂载点 -->
    <div
      v-else
      ref="containerRef"
      role="region"
      aria-label="子应用内容"
      class="w-full"
    />
  </div>
</template>
