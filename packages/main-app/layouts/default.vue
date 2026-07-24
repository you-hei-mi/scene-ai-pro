<script setup lang="ts">
/**
 * 主布局组件 — 侧边栏（可折叠）+ 顶部导航栏 + 内容区
 * 设计规范：设计文档 §9 主题令牌，玻璃态面板
 */
const { isAuthenticated, logout } = useAuth();
const collapsed = ref(false);
const route = useRoute();

/** 导航菜单项 */
const menuItems = computed(() => [
  { label: "仪表盘", icon: "i-lucide-layout-dashboard", to: "/", visible: true },
  { label: "场景管理", icon: "i-lucide-box", to: "/scene-manager", visible: isAuthenticated.value },
  { label: "Skill 管理", icon: "i-lucide-wand", to: "/skill-manager", visible: isAuthenticated.value },
  { label: "AI 对话", icon: "i-lucide-message-square", to: "/chat", visible: isAuthenticated.value },
  { label: "AI 供应商", icon: "i-lucide-server", to: "/system/ai-providers", visible: isAuthenticated.value },
  { label: "知识库", icon: "i-lucide-library", to: "/knowledge-base", visible: isAuthenticated.value },
  { label: "系统设置", icon: "i-lucide-settings", to: "/system/settings", visible: isAuthenticated.value },
  { label: "审计日志", icon: "i-lucide-shield-check", to: "/system/audit", visible: isAuthenticated.value },
  { label: "Token 管理", icon: "i-lucide-key", to: "/system/tokens", visible: isAuthenticated.value },
  { label: "角色管理", icon: "i-lucide-users", to: "/system/roles", visible: isAuthenticated.value },
]);

const filteredMenuItems = computed(() => menuItems.value.filter((item) => item.visible));
</script>

<template>
  <div class="flex h-screen bg-gray-50 dark:bg-gray-950">
    <!-- 侧边栏 -->
    <nav
      role="navigation"
      aria-label="主导航"
      class="fixed left-0 top-0 h-full z-40 flex flex-col bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-r border-gray-200 dark:border-gray-800 transition-all duration-300"
      :class="collapsed ? 'w-[72px]' : 'w-[296px]'"
    >
      <div class="flex items-center h-[88px] px-4 border-b border-gray-200 dark:border-gray-800 shrink-0">
        <span class="text-xl font-bold text-primary-600 dark:text-primary-400 truncate">
          {{ collapsed ? 'SA' : 'Scene AI' }}
        </span>
      </div>
      <div class="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        <UTooltip
          v-for="item in filteredMenuItems"
          :key="item.to"
          :text="collapsed ? item.label : ''"
          side="right"
          :delay-duration="300"
        >
          <UButton
            :to="item.to"
            :variant="route.path === item.to ? 'soft' : 'ghost'"
            block
            class="justify-start h-11"
            :class="{ 'px-3': collapsed, 'px-4': !collapsed }"
            :aria-label="item.label"
          >
            <UIcon :name="item.icon" class="size-5 shrink-0" />
            <span v-if="!collapsed" class="ml-3 truncate">{{ item.label }}</span>
          </UButton>
        </UTooltip>
      </div>
      <div class="p-2 border-t border-gray-200 dark:border-gray-800 shrink-0">
        <UTooltip :text="collapsed ? '展开侧边栏' : ''" side="right" :delay-duration="300">
          <UButton
            variant="ghost"
            block
            class="justify-start h-11"
            :class="{ 'px-3': collapsed, 'px-4': !collapsed }"
            :aria-label="collapsed ? '展开侧边栏' : '折叠侧边栏'"
            @click="collapsed = !collapsed"
          >
            <UIcon :name="collapsed ? 'i-lucide-chevron-right' : 'i-lucide-chevron-left'" class="size-5 shrink-0" />
            <span v-if="!collapsed" class="ml-3">折叠菜单</span>
          </UButton>
        </UTooltip>
        <ThemeToggle />
        <UButton
          v-if="isAuthenticated"
          variant="ghost"
          block
          class="justify-start h-11 mt-1"
          :class="{ 'px-3': collapsed, 'px-4': !collapsed }"
          aria-label="退出登录"
          @click="logout"
        >
          <UIcon name="i-lucide-log-out" class="size-5 shrink-0" />
          <span v-if="!collapsed" class="ml-3">退出登录</span>
        </UButton>
      </div>
    </nav>

    <!-- 主内容区 -->
    <div class="flex-1 flex flex-col transition-all duration-300" :class="collapsed ? 'ml-[72px]' : 'ml-[296px]'">
      <header class="h-[88px] shrink-0 flex items-center justify-between px-6 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <h1 class="text-lg font-semibold text-gray-900 dark:text-white">
          控制台
        </h1>
        <div class="flex items-center gap-3">
          <span v-if="isAuthenticated" class="text-sm text-gray-500 dark:text-gray-400">
            已认证
          </span>
        </div>
      </header>
      <main role="main" aria-label="页面内容" class="flex-1 overflow-y-auto p-6">
        <slot />
      </main>
    </div>
  </div>
</template>
