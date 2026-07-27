<script setup lang="ts">
/**
 * AppSidebar — 全局可复用侧边栏
 * 设计来源：原型图 scene_ai 左侧固定导航栏
 * 功能：品牌标识、主导航菜单切换、折叠/展开、用户区
 * 复用场景：所有页面通过 layouts/default.vue 引入
 */

/** 导航菜单项类型 */
interface NavItem {
  label: string;
  icon: string;
  to?: string;
  /** 外部分组标题，用于分段 */
  group?: string;
}

const route = useRoute();
const { isAuthenticated, logout } = useAuth();
const colorMode = useColorMode();

/** 折叠状态 */
const collapsed = ref(false);

/** 主导航菜单 — 可在所有页面间切换 */
const navItems: NavItem[] = [
  { label: '对话', icon: 'i-lucide-message-circle', to: '/chat' },
  { label: '智能体', icon: 'i-lucide-bot', to: '/scene-manager' },
  { label: '知识库', icon: 'i-lucide-database', to: '/knowledge-base' },
  { label: '工作流', icon: 'i-lucide-workflow', to: '/skill-manager' },
  { label: '技能中心', icon: 'i-lucide-puzzle', to: '/skill-manager' },
];

/** 热门应用分组 */
const hotApps: NavItem[] = [
  { label: '无限画布', icon: 'i-lucide-layout-grid', to: '/scene-manager/market' },
];

/** 底部工具菜单 */
const bottomItems: NavItem[] = [
  { label: '工作台', icon: 'i-lucide-terminal', to: '/system/settings' },
  { label: '系统设置', icon: 'i-lucide-settings', to: '/system/settings' },
  { label: '审计日志', icon: 'i-lucide-shield-check', to: '/system/audit' },
  { label: 'Token 管理', icon: 'i-lucide-key', to: '/system/tokens' },
  { label: '角色管理', icon: 'i-lucide-users', to: '/system/roles' },
  { label: 'AI 供应商', icon: 'i-lucide-server', to: '/system/ai-providers' },
];

/** 判断菜单项是否激活 */
function isActive(item: NavItem): boolean {
  if (!item.to) return false;
  return route.path === item.to;
}

/** 切换暗色/亮色主题 */
function toggleTheme() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark';
}
</script>

<template>
  <aside
    role="navigation"
    aria-label="主导航"
    class="fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-outline-variant/30 bg-panel-glass py-xl px-base glass-panel transition-all duration-300"
    :class="collapsed ? 'w-sidebar-collapsed' : 'w-sidebar'"
  >
    <!-- 品牌标识区 -->
    <div class="mb-3xl flex items-center gap-md px-md">
      <div class="flex size-10 items-center justify-center rounded-xl bg-primary-container text-white">
        <UIcon name="i-lucide-sparkles" class="size-5" />
      </div>
      <div v-if="!collapsed">
        <h1 class="font-display text-lg font-bold leading-none text-primary">Scene AI</h1>
        <p class="mt-1 text-[10px] font-bold uppercase tracking-widest text-text-faint">Unified Workspace</p>
      </div>
      <button
        class="ml-auto flex size-8 items-center justify-center rounded-full bg-panel-muted text-text-soft transition-all hover:bg-accent-soft hover:text-primary active:scale-95"
        :aria-label="collapsed ? '展开侧边栏' : '收起侧边栏'"
        title="折叠侧边栏"
        @click="collapsed = !collapsed"
      >
        <UIcon :name="collapsed ? 'i-lucide-panel-left-open' : 'i-lucide-panel-left-close'" class="size-4" />
      </button>
    </div>

    <!-- 新会话按钮 -->
    <div class="mb-lg px-md">
      <UButton
        to="/chat"
        block
        size="lg"
        color="primary"
        class="rounded-full font-semibold shadow-[0_4px_12px_rgba(21,87,255,0.3)] transition-transform hover:scale-[1.02] active:scale-95"
        :class="collapsed ? 'px-0' : ''"
        :aria-label="collapsed ? '新会话' : ''"
      >
        <UIcon name="i-lucide-plus" class="size-4 shrink-0" />
        <span v-if="!collapsed">新会话</span>
      </UButton>
    </div>

    <!-- 导航菜单（可滚动） -->
    <nav class="flex-1 space-y-md overflow-y-auto no-scrollbar">
      <!-- 主导航 -->
      <UButton
        v-for="item in navItems"
        :key="item.label"
        :to="item.to"
        :variant="isActive(item) ? 'soft' : 'ghost'"
        color="neutral"
        block
        class="h-auto justify-start rounded-xl border p-md transition-all"
        :class="[
          isActive(item)
            ? 'border-accent-ring bg-accent-soft text-primary'
            : 'border-transparent text-text-soft hover:border-outline-variant/30 hover:bg-panel-muted hover:text-primary',
          collapsed ? 'justify-center px-0' : '',
        ]"
        :aria-label="item.label"
      >
        <UIcon :name="item.icon" class="size-5 shrink-0" />
        <span v-if="!collapsed" class="font-body-md">{{ item.label }}</span>
      </UButton>

      <!-- 热门应用分组 -->
      <div v-if="!collapsed" class="pb-sm px-md pt-lg">
        <h3 class="font-display text-xs font-bold uppercase tracking-widest text-text-faint">热门应用</h3>
      </div>
      <UButton
        v-for="item in hotApps"
        :key="item.label"
        :to="item.to"
        :variant="isActive(item) ? 'soft' : 'ghost'"
        color="neutral"
        block
        class="h-auto justify-start rounded-xl border p-md transition-all"
        :class="[
          isActive(item)
            ? 'border-accent-ring bg-accent-soft text-primary'
            : 'border-transparent text-text-soft hover:border-outline-variant/30 hover:bg-panel-muted hover:text-primary',
          collapsed ? 'justify-center px-0' : '',
        ]"
        :aria-label="item.label"
      >
        <UIcon :name="item.icon" class="size-5 shrink-0" />
        <span v-if="!collapsed" class="font-body-md">{{ item.label }}</span>
      </UButton>
    </nav>

    <!-- 底部用户区 -->
    <div class="mt-auto space-y-md border-t border-outline-variant/30 pt-xl">
      <!-- 底部工具菜单 -->
      <UButton
        v-for="item in bottomItems"
        :key="item.label"
        :to="item.to"
        :variant="isActive(item) ? 'soft' : 'ghost'"
        color="neutral"
        block
        class="h-auto justify-start rounded-xl p-md transition-all"
        :class="[
          isActive(item)
            ? 'bg-accent-soft text-primary'
            : 'text-text-soft hover:bg-panel-muted hover:text-primary',
          collapsed ? 'justify-center px-0' : '',
        ]"
        :aria-label="item.label"
      >
        <UIcon :name="item.icon" class="size-5 shrink-0" />
        <span v-if="!collapsed" class="font-body-md">{{ item.label }}</span>
      </UButton>

      <!-- 用户信息卡片 -->
      <div
        class="flex items-center gap-md border-t border-outline-variant/10 p-md"
        :class="collapsed ? 'justify-center' : ''"
      >
        <div class="size-8 shrink-0 overflow-hidden rounded-full border border-outline-variant/30 bg-panel-muted">
          <div class="flex size-full items-center justify-center bg-primary-container text-xs font-bold text-white">
            A
          </div>
        </div>
        <div v-if="!collapsed" class="flex-1 overflow-hidden">
          <p class="truncate text-sm font-bold text-on-surface">Alex Chen</p>
          <p class="text-[10px] uppercase tracking-tight text-text-faint">Pro Plan</p>
        </div>
        <button
          v-if="!collapsed"
          class="flex size-8 items-center justify-center rounded-full text-text-faint transition-all hover:bg-accent-soft hover:text-primary active:scale-95"
          title="切换主题"
          aria-label="切换主题"
          @click="toggleTheme"
        >
          <UIcon :name="colorMode.value === 'dark' ? 'i-lucide-sun' : 'i-lucide-moon'" class="size-4" />
        </button>
        <button
          v-if="!collapsed && isAuthenticated"
          class="flex size-8 items-center justify-center rounded-full text-text-faint transition-all hover:bg-accent-soft hover:text-primary active:scale-95"
          title="退出登录"
          aria-label="退出登录"
          @click="logout"
        >
          <UIcon name="i-lucide-log-out" class="size-4" />
        </button>
      </div>
    </div>
  </aside>
</template>
