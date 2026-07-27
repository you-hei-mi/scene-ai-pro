<script setup lang="ts">
/**
 * HistorySidebar — 聊天历史会话栏
 * 设计来源：原型图 scene_ai 历史会话侧边栏
 * 功能：会话搜索、会话列表展示、会话切换
 */

/** 历史会话项类型 */
interface ChatSession {
  id: string;
  title: string;
  active?: boolean;
}

/** 搜索关键词 */
const searchQuery = ref('');

/** 模拟历史会话数据 */
const sessions = ref<ChatSession[]>([
  { id: '1', title: '智能自动化分析', active: true },
  { id: '2', title: 'Python 脚本优化' },
  { id: '3', title: '设计系统讨论' },
  { id: '4', title: '数据库架构重构' },
  { id: '5', title: 'API 接口设计规范' },
]);

/** 过滤后的会话列表 */
const filteredSessions = computed(() => {
  if (!searchQuery.value) return sessions.value;
  return sessions.value.filter(s => s.title.includes(searchQuery.value));
});

/** 选中会话 */
const emit = defineEmits<{
  select: [id: string];
}>();

function selectSession(id: string) {
  sessions.value.forEach(s => s.active = s.id === id);
  emit('select', id);
}
</script>

<template>
  <aside
    id="history-sidebar"
    class="fixed left-[calc(18.5rem+0.75rem)] top-xl bottom-xl z-40 flex w-[280px] flex-col rounded-xl border border-outline-variant/20 bg-panel-glass glass-panel shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
  >
    <!-- 标题区 -->
    <div class="flex items-center justify-between p-lg">
      <h3 class="font-display text-lg text-on-surface">历史会话</h3>
      <button
        class="flex size-8 items-center justify-center rounded-full text-primary transition-colors hover:bg-accent-soft"
        aria-label="新建会话"
      >
        <UIcon name="i-lucide-plus" class="size-4" />
      </button>
    </div>

    <!-- 搜索框 -->
    <div class="mb-md px-lg">
      <UInput
        v-model="searchQuery"
        icon="i-lucide-search"
        placeholder="搜索会话..."
        size="sm"
        class="w-full"
        :ui="{ base: 'bg-surface-container-low border-none rounded-lg focus:ring-1 focus:ring-primary/20' }"
      />
    </div>

    <!-- 会话列表 -->
    <div class="flex-1 space-y-xs overflow-y-auto no-scrollbar px-sm">
      <div
        v-for="session in filteredSessions"
        :key="session.id"
        class="flex cursor-pointer items-center gap-md rounded-lg p-md transition-all"
        :class="session.active
          ? 'bg-gradient-to-br from-accent-soft to-transparent text-primary'
          : 'text-text-soft hover:bg-accent-soft hover:text-primary'"
        @click="selectSession(session.id)"
      >
        <UIcon name="i-lucide-message-square" class="size-4 shrink-0" />
        <span class="truncate text-sm" :class="session.active ? 'font-bold' : ''">{{ session.title }}</span>
      </div>
    </div>
  </aside>
</template>
