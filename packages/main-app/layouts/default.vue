<script setup lang="ts">
/**
 * 默认布局 — AppSidebar 侧边栏 + 内容区
 * 侧边栏可复用于所有页面，主内容区由各页面自行布局
 */
</script>

<template>
  <div class="flex h-screen overflow-hidden bg-bg-warm text-on-surface">
    <!-- 可复用侧边栏 -->
    <AppSidebar />

    <!-- 主内容区 — 各页面自行决定内部布局 -->
    <main role="main" class="flex-1 flex flex-col overflow-hidden">
      <slot />
    </main>
  </div>
</template>
