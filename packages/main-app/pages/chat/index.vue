<script setup lang="ts">
/**
 * 聊天页面 — AI 对话主界面
 * 设计来源：原型图 scene_ai_1（空状态）+ scene_ai_2（对话状态）
 * 布局：历史会话栏 + 主内容区（顶栏 + 消息区 + 输入区）+ 辅助面板
 * 状态切换：无消息时显示空状态欢迎页，有消息时显示对话视图 + 辅助面板
 */

/** 聊天消息类型 */
interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  time?: string;
}

/** 消息列表 */
const messages = ref<ChatMessage[]>([]);

/** AI 是否正在回复 */
const streaming = ref(false);

/** 当前对话标题 */
const conversationTitle = ref('新会话');

/** 是否有对话内容 — 决定空状态 / 对话状态 */
const hasConversation = computed(() => messages.value.length > 0);

/** 辅助面板可见性 — 仅对话状态显示 */
const showAuxPanel = ref(false);

/** 主内容区动态边距 — 避让历史会话栏和辅助面板 */
const mainStyle = computed(() => ({
  marginLeft: 'calc(18.5rem + 280px + 1.5rem)',
  marginRight: showAuxPanel.value ? 'calc(320px + 1.5rem)' : '0',
}));

/** 获取当前时间（HH:MM 格式） */
function getTime(): string {
  return new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

/** 发送消息 — 添加用户消息并模拟 AI 回复 */
async function sendMessage(text: string) {
  // 首次发送时更新标题
  if (messages.value.length === 0) {
    conversationTitle.value = text.slice(0, 12) + (text.length > 12 ? '...' : '');
  }

  // 添加用户消息
  messages.value.push({ role: 'user', content: text, time: getTime() });
  streaming.value = true;
  showAuxPanel.value = true;

  // 模拟 AI 回复（后续接入真实 SSE 流式接口）
  setTimeout(() => {
    streaming.value = false;
    messages.value.push({
      role: 'assistant',
      content: '你好！我已经为您分析了当前的需求。针对您的问题，我将为您提供详细的解答和优化建议。',
      time: getTime(),
    });
  }, 2000);
}

/** 切换辅助面板 */
function toggleAuxPanel() {
  showAuxPanel.value = !showAuxPanel.value;
}
</script>

<template>
  <!-- 历史会话栏（固定定位） -->
  <ChatHistorySidebar />

  <!-- 主内容区 — 动态避让历史会话栏和辅助面板 -->
  <main class="relative flex h-screen flex-col bg-bg-warm" :style="mainStyle">
    <!-- 顶栏 -->
    <header class="z-40 flex h-topbar items-center justify-between px-xl">
      <!-- 左侧：侧边栏切换 -->
      <div class="flex flex-1 items-center justify-start">
        <button
          class="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-surface-container-low"
          aria-label="切换历史会话栏"
        >
          <UIcon name="i-lucide-panel-left" class="size-5" />
        </button>
      </div>

      <!-- 中间：智能体标签 + 对话标题 -->
      <div class="flex items-center gap-sm">
        <div class="flex items-center gap-xs rounded-full bg-accent-soft px-sm py-1">
          <UIcon name="i-lucide-bot" class="size-3 text-primary" />
          <span class="text-xs font-bold uppercase tracking-tight text-primary">编程助手</span>
        </div>
        <h2 class="font-display text-lg text-on-surface">{{ conversationTitle }}</h2>
      </div>

      <!-- 右侧：辅助面板切换 -->
      <div class="flex flex-1 items-center justify-end">
        <button
          class="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-surface-container-low"
          :class="showAuxPanel ? 'text-primary' : ''"
          title="切换辅助面板"
          aria-label="切换辅助面板"
          @click="toggleAuxPanel"
        >
          <UIcon name="i-lucide-panel-right" class="size-5" />
        </button>
      </div>
    </header>

    <!-- 消息内容区 -->
    <div class="flex flex-1 overflow-hidden">
      <!-- 会话进度指示器（左侧细条） -->
      <div class="glass-panel relative flex w-12 flex-col items-center justify-center gap-lg border-r border-outline-variant/10 py-xl">
        <div class="group relative size-1.5 cursor-pointer rounded-full bg-primary shadow-[0_0_8px_rgba(21,87,255,0.5)]">
          <div class="absolute left-8 top-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-inverse-surface px-2 py-1 text-[10px] text-inverse-on-surface opacity-0 transition-opacity group-hover:opacity-100">
            {{ conversationTitle }}
          </div>
        </div>
        <div class="h-4 w-1 cursor-pointer rounded-full bg-outline-variant/40 transition-colors hover:bg-primary/40" />
        <div class="h-4 w-1 cursor-pointer rounded-full bg-outline-variant/40 transition-colors hover:bg-primary/40" />
      </div>

      <!-- 空状态 / 消息列表 -->
      <ChatEmptyState v-if="!hasConversation" @send="sendMessage" />
      <ChatMessageList v-else :messages="messages" :streaming="streaming" />
    </div>

    <!-- 浮动输入区 -->
    <ChatInput @send="sendMessage" />
  </main>

  <!-- 右侧辅助面板（仅对话状态显示） -->
  <ChatAuxiliaryPanel v-if="showAuxPanel" />
</template>
