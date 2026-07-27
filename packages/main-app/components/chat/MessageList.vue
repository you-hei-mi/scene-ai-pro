<script setup lang="ts">
/**
 * MessageList — 聊天消息列表
 * 设计来源：原型图 scene_ai_2 消息内容区
 * 功能：AI 消息气泡（含代码块）、用户消息气泡、打字指示器、消息操作按钮
 */

/** 消息类型 */
interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  time?: string;
}

/** 属性：消息列表 + 是否正在流式输出 */
const props = defineProps<{
  messages: ChatMessage[];
  streaming?: boolean;
}>();

/** 复制代码到剪贴板 */
async function copyCode(code: string) {
  try {
    await navigator.clipboard.writeText(code);
  } catch {
    // 剪贴板 API 不可用时静默失败
  }
}
</script>

<template>
  <div class="message-stream flex flex-1 flex-col space-y-xl overflow-y-auto p-xl pb-32">
    <!-- 遍历消息 -->
    <template v-for="(msg, idx) in messages" :key="idx">
      <!-- AI 消息 -->
      <div
        v-if="msg.role === 'assistant'"
        class="flex max-w-[85%] flex-col items-start animate-fade-slide-up"
      >
        <!-- 消息头：头像 + 时间 -->
        <div class="mb-sm flex items-center gap-sm px-md">
          <div class="flex size-6 items-center justify-center rounded-full bg-accent-soft">
            <UIcon name="i-lucide-bot" class="size-3 text-primary" />
          </div>
          <span class="text-xs font-bold uppercase text-text-faint">Scene AI • {{ msg.time || '刚刚' }}</span>
        </div>

        <!-- 消息内容气泡 -->
        <div class="rounded-lg border border-white/50 bg-panel-muted p-xl text-on-surface-variant font-body-md leading-relaxed shadow-sm">
          {{ msg.content }}

          <!-- 代码块（示例：检测代码内容时展示） -->
          <div class="relative mt-md rounded-xl bg-inverse-surface p-xl font-mono text-mono-md text-inverse-on-surface group">
            <!-- 复制按钮 -->
            <button
              class="absolute right-md top-md flex size-8 items-center justify-center rounded-full text-text-faint opacity-0 transition-opacity hover:text-primary group-hover:opacity-100"
              title="复制代码"
              aria-label="复制代码"
              @click="copyCode(`import asyncio\nfrom scene_ai.core import Pipeline`)"
            >
              <UIcon name="i-lucide-copy" class="size-4" />
            </button>
            <pre class="overflow-x-auto"><code>import asyncio
from scene_ai.core import Pipeline

async def optimize_sync(data_stream):
    pipeline = Pipeline(id="auto-flow-01")
    # 异步批量处理提高吞吐量
    async for batch in data_stream.chunk(100):
        await pipeline.sync(batch, strategy="high-priority")
    return True</code></pre>
          </div>
        </div>

        <!-- 消息操作按钮 -->
        <div class="mt-sm flex gap-md px-md">
          <button class="flex size-8 items-center justify-center rounded-full text-text-faint transition-all hover:border hover:border-primary/20 hover:bg-accent-soft hover:text-primary" title="复制" aria-label="复制">
            <UIcon name="i-lucide-copy" class="size-4" />
          </button>
          <button class="flex size-8 items-center justify-center rounded-full text-text-faint transition-all hover:border hover:border-primary/20 hover:bg-accent-soft hover:text-success" title="赞" aria-label="赞">
            <UIcon name="i-lucide-thumbs-up" class="size-4" />
          </button>
          <button class="flex size-8 items-center justify-center rounded-full text-text-faint transition-all hover:border hover:border-primary/20 hover:bg-accent-soft hover:text-error" title="踩" aria-label="踩">
            <UIcon name="i-lucide-thumbs-down" class="size-4" />
          </button>
          <button class="flex size-8 items-center justify-center rounded-full text-text-faint transition-all hover:border hover:border-primary/20 hover:bg-accent-soft hover:text-primary" title="收藏到知识库" aria-label="收藏到知识库">
            <UIcon name="i-lucide-pin" class="size-4" />
          </button>
        </div>
      </div>

      <!-- 用户消息 -->
      <div
        v-else
        class="flex max-w-[85%] flex-col items-end self-end animate-fade-slide-up"
        style="animation-delay: 0.15s;"
      >
        <!-- 消息头：时间 -->
        <div class="mb-sm flex items-center gap-sm px-md">
          <span class="text-xs font-bold uppercase text-text-faint">You • {{ msg.time || '刚刚' }}</span>
          <div class="flex size-6 items-center justify-center rounded-full bg-primary-container">
            <UIcon name="i-lucide-user" class="size-3 text-white" />
          </div>
        </div>
        <!-- 消息内容气泡 -->
        <div class="rounded-lg bg-primary px-xl py-lg text-white shadow-sm">
          {{ msg.content }}
        </div>
      </div>
    </template>

    <!-- 打字指示器（AI 正在输入） -->
    <div v-if="streaming" class="flex items-center gap-sm px-md">
      <div class="flex size-6 items-center justify-center rounded-full bg-accent-soft">
        <UIcon name="i-lucide-bot" class="size-3 text-primary" />
      </div>
      <div class="flex gap-1 rounded-full bg-panel-muted px-lg py-sm">
        <div class="typing-dot size-1.5 rounded-full bg-primary/40" />
        <div class="typing-dot size-1.5 rounded-full bg-primary/40" />
        <div class="typing-dot size-1.5 rounded-full bg-primary/40" />
      </div>
    </div>
  </div>
</template>
