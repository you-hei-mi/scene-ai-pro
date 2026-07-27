<script setup lang="ts">
/**
 * AuxiliaryPanel — 右侧辅助面板
 * 设计来源：原型图 scene_ai_2 右侧辅助面板
 * 功能：知识库 / 提示词 Tab 切换、知识库数据源管理
 */

/** 当前激活的 Tab */
const activeTab = ref<'knowledge' | 'prompt'>('knowledge');

/** 知识库数据源列表 */
const dataSources = ref([
  {
    id: '1',
    name: '生产数据库_主库',
    icon: 'i-lucide-database',
    meta: '124 TABLES • SQL',
    color: 'text-success',
    bgColor: 'bg-emerald-50',
  },
  {
    id: '2',
    name: '系统架构设计.pdf',
    icon: 'i-lucide-file-text',
    meta: '42 PAGES • PDF',
    color: 'text-primary',
    bgColor: 'bg-primary-fixed',
  },
]);

/** 解绑数据源 */
function unbindSource(id: string) {
  dataSources.value = dataSources.value.filter(s => s.id !== id);
}
</script>

<template>
  <aside
    id="auxiliary-panel"
    class="fixed right-xl top-xl bottom-xl z-40 flex w-[320px] flex-col gap-xl rounded-xl border border-outline-variant/20 bg-panel-glass glass-panel p-lg shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
  >
    <!-- 标题区 -->
    <div class="mb-sm flex items-center justify-between">
      <h3 class="font-display text-sm font-bold text-on-surface">辅助面板</h3>
      <button
        class="flex size-8 items-center justify-center rounded-full text-text-soft transition-all hover:bg-accent-soft hover:text-primary"
        title="属性设置"
        aria-label="属性设置"
      >
        <UIcon name="i-lucide-sliders-horizontal" class="size-4" />
      </button>
    </div>

    <!-- Tab 切换 -->
    <div class="flex rounded-xl bg-surface-container-low p-xs">
      <button
        class="flex-1 rounded-lg py-sm text-xs font-bold transition-all"
        :class="activeTab === 'knowledge' ? 'bg-white text-primary shadow-sm' : 'text-text-faint hover:text-on-surface'"
        @click="activeTab = 'knowledge'"
      >
        知识库
      </button>
      <button
        class="flex-1 rounded-lg py-sm text-xs font-bold transition-all"
        :class="activeTab === 'prompt' ? 'bg-white text-primary shadow-sm' : 'text-text-faint hover:text-on-surface'"
        @click="activeTab = 'prompt'"
      >
        提示词
      </button>
    </div>

    <!-- Tab 内容区 -->
    <div class="flex-1 space-y-lg overflow-y-auto no-scrollbar">
      <!-- 知识库 Tab -->
      <div v-if="activeTab === 'knowledge'" class="space-y-lg">
        <!-- 搜索框 -->
        <div>
          <UInput
            icon="i-lucide-search"
            placeholder="搜索知识库..."
            size="sm"
            class="w-full"
            :ui="{ base: 'bg-surface-container-low border-none rounded-lg focus:ring-1 focus:ring-primary/20' }"
          />
        </div>

        <!-- 数据源卡片 -->
        <div class="space-y-sm">
          <div
            v-for="source in dataSources"
            :key="source.id"
            class="group cursor-pointer rounded-xl border border-outline-variant/20 bg-white p-md transition-all hover:border-primary/30"
          >
            <div class="mb-xs flex items-center gap-md">
              <div class="flex size-8 items-center justify-center rounded-lg" :class="source.bgColor">
                <UIcon :name="source.icon" class="size-4" :class="source.color" />
              </div>
              <div class="flex-1">
                <h4 class="text-sm font-bold text-on-surface">{{ source.name }}</h4>
                <p class="font-mono text-[10px] uppercase tracking-widest text-text-faint">{{ source.meta }}</p>
              </div>
              <button
                class="text-text-faint opacity-0 transition-opacity hover:text-error group-hover:opacity-100"
                aria-label="解绑数据源"
                @click="unbindSource(source.id)"
              >
                <UIcon name="i-lucide-unlink" class="size-4" />
              </button>
            </div>
          </div>
        </div>

        <!-- 添加数据源按钮 -->
        <button class="flex w-full items-center justify-center gap-sm rounded-xl border border-dashed border-outline-variant/40 py-sm text-xs font-bold text-text-soft transition-all hover:border-primary/40 hover:bg-white">
          <UIcon name="i-lucide-plus" class="size-4" />
          添加数据源
        </button>
      </div>

      <!-- 提示词 Tab -->
      <div v-else class="space-y-lg">
        <p class="text-sm text-text-soft">暂无提示词模板，点击下方按钮创建。</p>
        <button class="flex w-full items-center justify-center gap-sm rounded-xl border border-dashed border-outline-variant/40 py-sm text-xs font-bold text-text-soft transition-all hover:border-primary/40 hover:bg-white">
          <UIcon name="i-lucide-plus" class="size-4" />
          添加提示词
        </button>
      </div>
    </div>
  </aside>
</template>
