<template>
  <div class="flex h-full flex-col">
    <!-- 消息列表 -->
    <div ref="messageContainer" class="flex-1 overflow-y-auto space-y-4 p-4" role="log" aria-label="对话消息" aria-live="polite">
      <div v-if="initialLoading" class="flex h-full items-center justify-center" role="status" aria-label="加载中">
        <USkeleton class="h-16 w-3/4" aria-hidden="true" />
      </div>
      <div v-else-if="messages.length === 0" class="flex h-full items-center justify-center">
        <div class="text-center opacity-50">
          <UIcon name="i-lucide-message-circle" class="mx-auto size-12 mb-3" />
          <p class="text-sm">开始与 AI 对话吧</p>
        </div>
      </div>

      <div
        v-for="(msg, idx) in messages"
        :key="idx"
        class="flex"
        :class="msg.role === 'user' ? 'justify-end' : 'justify-start'"
      >
        <div
          class="max-w-[70%] rounded-[var(--radius-lg)] px-4 py-3"
          :class="msg.role === 'user'
            ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
            : 'bg-[var(--color-surface-elevated)] border border-[var(--color-border)]'"
        >
          <p class="whitespace-pre-wrap text-sm">{{ msg.content }}</p>
        </div>
      </div>

      <!-- 流式输出中的临时消息 -->
      <div v-if="streamingContent" class="flex justify-start">
        <div class="max-w-[70%] rounded-[var(--radius-lg)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)] px-4 py-3">
          <p class="whitespace-pre-wrap text-sm">
            {{ streamingContent }}
            <span class="inline-block w-2 h-4 bg-current animate-pulse ml-0.5 align-text-bottom" />
          </p>
        </div>
      </div>
    </div>

    <!-- 输入区 -->
    <div class="border-t border-[var(--color-border)] p-4">
      <form @submit.prevent="sendMessage" class="flex gap-3">
        <UInput
          v-model="input"
          placeholder="输入消息..."
          :disabled="sending"
          class="flex-1"
          autocomplete="off"
        />
        <UButton
          type="submit"
          :disabled="!input.trim() || sending"
          :loading="sending"
          color="primary"
          aria-label="发送消息"
        >
          <UIcon name="i-lucide-send" class="size-4" />
        </UButton>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const api = useApi();
const messages = ref<ChatMessage[]>([]);
const input = ref("");
const sending = ref(false);
const streamingContent = ref("");
const initialLoading = ref(true);
const messageContainer = ref<HTMLElement | null>(null);

onMounted(() => { initialLoading.value = false; });

function scrollToBottom() {
  nextTick(() => {
    if (messageContainer.value) {
      messageContainer.value.scrollTop = messageContainer.value.scrollHeight;
    }
  });
}

async function sendMessage() {
  const text = input.value.trim();
  if (!text || sending.value) return;

  // 添加用户消息
  messages.value.push({ role: "user", content: text });
  input.value = "";
  sending.value = true;
  scrollToBottom();

  try {
    const token = api.getToken();

    const response = await fetch("/api/ai/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        messages: messages.value.map((m) => ({ role: m.role, content: m.content })),
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`请求失败: ${response.status}`);
    }

    // 读取 SSE 流
    const reader = response.body?.getReader();
    if (!reader) throw new Error("无法读取响应流");

    const decoder = new TextDecoder();
    let fullContent = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n");

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          if (data === "[DONE]") break;
          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              fullContent += parsed.content;
              streamingContent.value = fullContent;
              scrollToBottom();
            }
          } catch {
            // 非 JSON 行，跳过
          }
        }
      }
    }

    // 流结束，添加助手消息
    if (fullContent) {
      messages.value.push({ role: "assistant", content: fullContent });
    }
    streamingContent.value = "";
  } catch (e: unknown) {
    const err = e as Error;
    messages.value.push({
      role: "assistant",
      content: `[错误] ${err.message || "请求失败，请稍后重试"}`,
    });
    streamingContent.value = "";
  } finally {
    sending.value = false;
    scrollToBottom();
  }
}
</script>
