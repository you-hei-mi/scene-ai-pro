<script setup lang="ts">
/**
 * ChatInput — 聊天输入区
 * 设计来源：原型图 scene_ai 底部浮动输入框
 * 功能：附件预览、文本输入、工具栏（技能/搜索/上传/知识库）、知识检索/深度思考开关、模型选择、发送
 */

/** 输入文本 */
const input = ref('');

/** 知识检索开关 */
const knowledgeSearch = ref(true);

/** 深度思考开关 */
const deepThink = ref(false);

/** 当前模型 */
const currentModel = ref('GPT-4 Turbo');

/** 模型选项 */
const modelOptions = [
  { label: 'GPT-4 Turbo', value: 'GPT-4 Turbo' },
  { label: 'GPT-4o', value: 'GPT-4o' },
  { label: 'Claude 3.5 Sonnet', value: 'Claude 3.5 Sonnet' },
  { label: 'DeepSeek V3', value: 'DeepSeek V3' },
];

const modelMenuOpen = ref(false);

/** 附件列表 */
const attachments = ref([
  { id: '1', name: '生产数据库_主库', icon: 'i-lucide-database', color: 'text-success' },
  { id: '2', name: '系统架构设计.pdf', icon: 'i-lucide-file-text', color: 'text-primary' },
]);

/** 快捷操作按钮 */
const quickActions = ['解释异步逻辑', '优化内存效率', '生成测试用例', '导出到 Git'];

const emit = defineEmits<{
  send: [text: string];
}>();

/** 发送消息 */
function sendMessage() {
  const text = input.value.trim();
  if (!text) return;
  emit('send', text);
  input.value = '';
}

/** 移除附件 */
function removeAttachment(id: string) {
  attachments.value = attachments.value.filter(a => a.id !== id);
}

/** 快捷操作填充输入框 */
function fillQuickAction(text: string) {
  input.value = text;
}
</script>

<template>
  <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-bg-warm via-bg-warm to-transparent p-xl">
    <div class="mx-auto max-w-4xl space-y-md">
      <!-- 快捷操作标签 -->
      <div class="flex gap-md overflow-x-auto pb-2 no-scrollbar">
        <button
          v-for="action in quickActions"
          :key="action"
          class="whitespace-nowrap rounded-full bg-accent-soft px-md py-sm text-sm font-semibold text-primary transition-all hover:bg-primary hover:text-white"
          @click="fillQuickAction(action)"
        >
          {{ action }}
        </button>
      </div>

      <!-- 输入框容器 -->
      <div
        class="overflow-hidden rounded-xl border border-outline-variant/40 bg-panel-strong glass-panel shadow-[0_20px_40px_rgba(0,0,0,0.08)] transition-all focus-within:ring-2 focus-within:ring-primary/20"
      >
        <!-- 附件预览栏 -->
        <div v-if="attachments.length > 0" class="flex gap-md overflow-x-auto border-b border-outline-variant/10 bg-surface-container-lowest/30 p-md no-scrollbar">
          <div
            v-for="att in attachments"
            :key="att.id"
            class="flex flex-shrink-0 items-center gap-sm rounded-lg border border-outline-variant/20 bg-panel-muted p-sm pr-md"
          >
            <div class="flex size-6 items-center justify-center rounded" :class="att.color === 'text-success' ? 'bg-emerald-50' : 'bg-primary-fixed'">
              <UIcon :name="att.icon" class="size-3.5" :class="att.color" />
            </div>
            <span class="text-[10px] font-bold">{{ att.name }}</span>
            <button class="ml-1 text-text-faint hover:text-error" aria-label="移除附件" @click="removeAttachment(att.id)">
              <UIcon name="i-lucide-x" class="size-3" />
            </button>
          </div>
        </div>

        <!-- 文本输入 -->
        <textarea
          v-model="input"
          class="w-full resize-none border-none bg-transparent p-xl font-body-md text-body-md focus:ring-0 focus:outline-none"
          placeholder="输入消息，或输入 '/' 唤起 AI 技能..."
          rows="2"
          style="border-radius: 8px;"
          @keydown.enter.exact.prevent="sendMessage"
        />

        <!-- 工具栏 -->
        <div class="flex items-center justify-between border-t border-outline-variant/10 bg-surface-container-lowest/50 px-xl py-md">
          <!-- 左侧工具按钮 -->
          <div class="flex items-center gap-md">
            <button class="flex size-9 items-center justify-center rounded-full text-text-soft transition-all hover:border hover:border-primary/20 hover:bg-accent-soft hover:text-primary" title="AI 技能" aria-label="AI 技能">
              <UIcon name="i-lucide-terminal" class="size-4" />
            </button>
            <button class="flex size-9 items-center justify-center rounded-full text-text-soft transition-all hover:border hover:border-primary/20 hover:bg-accent-soft hover:text-primary" title="搜索" aria-label="搜索">
              <UIcon name="i-lucide-search" class="size-4" />
            </button>
            <button class="flex size-9 items-center justify-center rounded-full text-text-soft transition-all hover:border hover:border-primary/20 hover:bg-accent-soft hover:text-primary" title="上传文件" aria-label="上传文件">
              <UIcon name="i-lucide-paperclip" class="size-4" />
            </button>
            <button class="flex size-9 items-center justify-center rounded-full text-text-soft transition-all hover:border hover:border-primary/20 hover:bg-accent-soft hover:text-primary" title="知识库绑定" aria-label="知识库绑定">
              <UIcon name="i-lucide-database" class="size-4" />
            </button>

            <!-- 分隔线 -->
            <div class="mx-1 h-4 w-px bg-outline-variant/30" />

            <!-- 知识检索开关 -->
            <button class="flex cursor-pointer items-center gap-sm group" @click="knowledgeSearch = !knowledgeSearch">
              <div class="relative h-4 w-8 rounded-full transition-colors" :class="knowledgeSearch ? 'bg-success' : 'bg-outline-variant/40'">
                <div class="absolute top-0.5 size-3 rounded-full bg-white shadow-sm transition-all" :class="knowledgeSearch ? 'right-0.5' : 'left-0.5'" />
              </div>
              <span class="text-[10px] font-bold uppercase tracking-tight transition-colors" :class="knowledgeSearch ? 'text-success' : 'text-text-faint'">知识检索</span>
            </button>
          </div>

          <!-- 右侧：深度思考 + 模型选择 + 发送 -->
          <div class="flex items-center gap-md">
            <!-- 深度思考开关 -->
            <button class="flex cursor-pointer items-center gap-sm group" @click="deepThink = !deepThink">
              <div class="relative h-4 w-8 rounded-full transition-colors" :class="deepThink ? 'bg-success' : 'bg-outline-variant/40 group-hover:bg-success/40'">
                <div class="absolute top-0.5 size-3 rounded-full bg-white shadow-sm transition-all" :class="deepThink ? 'right-0.5' : 'left-0.5'" />
              </div>
              <span class="text-[10px] font-bold uppercase tracking-tight transition-colors" :class="deepThink ? 'text-success' : 'text-text-faint'">深度思考</span>
            </button>

            <!-- 模型选择器 -->
            <div class="relative">
              <button
                class="flex cursor-pointer items-center gap-xs rounded-full bg-panel-muted px-md py-md transition-colors hover:bg-surface-container-low"
                @click="modelMenuOpen = !modelMenuOpen"
              >
                <span class="text-[10px] font-bold uppercase tracking-widest text-text-soft">{{ currentModel }}</span>
                <UIcon name="i-lucide-chevron-down" class="size-3 text-text-faint" />
              </button>
              <!-- 下拉菜单 -->
              <div
                v-if="modelMenuOpen"
                class="absolute bottom-full right-0 mb-sm w-48 rounded-lg border border-outline-variant/30 bg-panel-strong p-xs shadow-lg"
              >
                <button
                  v-for="opt in modelOptions"
                  :key="opt.value"
                  class="block w-full rounded-md px-md py-sm text-left text-sm transition-colors hover:bg-accent-soft hover:text-primary"
                  :class="opt.value === currentModel ? 'font-bold text-primary' : 'text-text-soft'"
                  @click="currentModel = opt.value; modelMenuOpen = false"
                >
                  {{ opt.label }}
                </button>
              </div>
            </div>

            <!-- 发送按钮 -->
            <UButton
              color="primary"
              class="rounded-full font-semibold shadow-[0_4px_12px_rgba(21,87,255,0.3)] transition-transform hover:scale-[1.02] active:scale-95"
              :disabled="!input.trim()"
              aria-label="发送消息"
              @click="sendMessage"
            >
              <span>发送</span>
              <UIcon name="i-lucide-send" class="size-4" />
            </UButton>
          </div>
        </div>
      </div>

      <!-- 免责声明 -->
      <p class="text-center text-text-faint">AI 生成可能有误 注意核实</p>
    </div>
  </div>
</template>
