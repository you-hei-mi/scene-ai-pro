<script setup lang="ts">
/**
 * RAG 知识库检索演示
 * 通过主应用的 __SCENE_AI__ 桥接获取 Token，或通过 props 接收
 */
import { ref, computed } from "vue";

interface RagSource {
  fileName?: string;
  file_name?: string;
  snippet: string;
  score?: number;
}

interface RagResult {
  answer: string;
  sources: RagSource[];
  error?: string;
}

interface KbInfo {
  id: string;
  name: string;
  description?: string;
}

const props = defineProps<{
  kbId?: string;
  kbName?: string;
  token?: string;
  apiBase?: string;
}>();

const query = ref("");
const loading = ref(false);
const result = ref<RagResult | null>(null);
const error = ref("");
const knowledgeBases = ref<KbInfo[]>([]);
const selectedKbId = ref(props.kbId ?? "");
const kbsLoading = ref(false);

const hasAnswer = computed(() => result.value && !result.value.error);
const hasSources = computed(() => result.value && result.value.sources.length > 0);
const sources = computed(() =>
  (result.value?.sources ?? []).map((s) => ({
    fileName: s.fileName ?? s.file_name ?? "未知来源",
    snippet: s.snippet,
    score: s.score ?? 0,
  }))
);

function getToken(): string {
  if (props.token) return props.token;
  const bridge = (window as any).__SCENE_AI__;
  if (bridge?.token) return bridge.token;
  return "";
}

function getApiBase(): string {
  return props.apiBase ?? "/api";
}

async function loadKnowledgeBases() {
  kbsLoading.value = true;
  try {
    const resp = await fetch(getApiBase() + "/knowledge-base", {
      headers: { Authorization: "Bearer " + getToken() },
    });
    if (resp.ok) {
      knowledgeBases.value = await resp.json();
      if (!selectedKbId.value && knowledgeBases.value.length > 0) {
        selectedKbId.value = knowledgeBases.value[0].id;
      }
    }
  } catch {
    // 静默处理
  } finally {
    kbsLoading.value = false;
  }
}

async function search() {
  const q = query.value.trim();
  if (!q) return;
  if (!selectedKbId.value) {
    error.value = "请先选择一个知识库";
    return;
  }
  loading.value = true;
  error.value = "";
  result.value = null;
  try {
    const resp = await fetch(getApiBase() + "/ai/rag", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + getToken(),
      },
      body: JSON.stringify({
        query: q,
        knowledgeBaseId: selectedKbId.value,
        topK: 5,
      }),
    });
    if (!resp.ok) {
      throw new Error("请求失败: " + resp.status + " " + resp.statusText);
    }
    result.value = await resp.json();
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "请求失败，请稍后重试";
    error.value = msg;
  } finally {
    loading.value = false;
  }
}

function formatScore(s: number): string {
  return Math.round(s * 100) + "%";
}

loadKnowledgeBases();
</script>

<template>
  <div class="rag-viewer" role="main" aria-label="RAG 知识库检索">
    <div class="header">
      <h2 class="title">知识库检索</h2>
      <p class="subtitle" v-if="props.kbName">当前知识库：{{ props.kbName }}</p>
    </div>

    <div v-if="!props.kbId" class="kb-selector">
      <label class="label" for="kb-select">知识库</label>
      <select id="kb-select" v-model="selectedKbId" class="select-box" aria-label="选择知识库">
        <option value="" disabled>请选择知识库</option>
        <option v-for="kb in knowledgeBases" :key="kb.id" :value="kb.id">
          {{ kb.name }}
        </option>
      </select>
      <span v-if="kbsLoading" class="loading-hint" role="status">加载中...</span>
    </div>

    <form class="search-bar" @submit.prevent="search">
      <input
        v-model="query"
        type="text"
        class="search-input"
        placeholder="输入问题，检索知识库..."
        :disabled="loading"
        autocomplete="off"
        aria-label="检索问题"
      />
      <button
        type="submit"
        class="search-btn"
        :disabled="!query.trim() || loading"
        aria-label="开始检索"
      >
        <span v-if="loading" class="spinner" aria-hidden="true" />
        <span v-else>检索</span>
      </button>
    </form>

    <div v-if="error" class="error-box" role="alert">
      {{ error }}
    </div>

    <div v-if="loading" class="loading-area" role="status" aria-label="检索中">
      <div class="skeleton-line w-3/4" aria-hidden="true" />
      <div class="skeleton-line w-1/2" aria-hidden="true" />
      <div class="skeleton-line w-2/3" aria-hidden="true" />
    </div>

    <div v-if="!loading && !result && !error" class="empty-area">
      <div class="empty-icon" aria-hidden="true">&#x1F50D;</div>
      <p>输入问题开始检索知识库</p>
    </div>

    <div v-if="hasAnswer" class="result-area">
      <div class="answer-card">
        <div class="answer-label">AI 回答</div>
        <div class="answer-text">{{ result!.answer }}</div>
      </div>

      <div v-if="hasSources" class="sources-area">
        <h3 class="sources-title">参考来源</h3>
        <div v-for="(src, idx) in sources" :key="idx" class="source-item">
          <div class="source-header">
            <span class="source-file">{{ src.fileName }}</span>
            <span v-if="src.score > 0" class="source-score">{{ formatScore(src.score) }}</span>
          </div>
          <p class="source-snippet">{{ src.snippet }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rag-viewer {
  max-width: 720px;
  margin: 0 auto;
  padding: 24px 16px;
  color: var(--color-text, #1e293b);
}
.header {
  margin-bottom: 24px;
}
.title {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0 0 4px;
}
.subtitle {
  font-size: 0.875rem;
  color: var(--color-text-muted, #64748b);
  margin: 0;
}
.kb-selector {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.label {
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
}
.select-box {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--color-border, #e2e8f0);
  border-radius: 8px;
  font-size: 0.875rem;
  background: var(--color-surface, #fff);
  color: var(--color-text, #1e293b);
}
.loading-hint {
  font-size: 0.75rem;
  color: var(--color-text-muted, #94a3b8);
}
.search-bar {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}
.search-input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid var(--color-border, #e2e8f0);
  border-radius: 8px;
  font-size: 0.9375rem;
  background: var(--color-surface, #fff);
  color: var(--color-text, #1e293b);
  outline: none;
  transition: border-color 0.15s;
}
.search-input:focus {
  border-color: var(--color-primary, #3b82f6);
}
.search-input:disabled {
  opacity: 0.5;
}
.search-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  background: var(--color-primary, #3b82f6);
  color: #fff;
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: opacity 0.15s;
}
.search-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.error-box {
  padding: 12px 16px;
  border-radius: 8px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  font-size: 0.875rem;
  margin-bottom: 16px;
}
.loading-area {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}
.skeleton-line {
  height: 16px;
  border-radius: 4px;
  background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.2s ease-in-out infinite;
}
.w-3\/4 { width: 75%; }
.w-2\/3 { width: 66.6%; }
.w-1\/2 { width: 50%; }
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
.empty-area {
  text-align: center;
  padding: 48px 16px;
  color: var(--color-text-muted, #94a3b8);
}
.empty-icon {
  font-size: 2.5rem;
  margin-bottom: 12px;
}
.result-area {
  margin-top: 8px;
}
.answer-card {
  padding: 16px 20px;
  border-radius: 8px;
  background: var(--color-surface-elevated, #f8fafc);
  border: 1px solid var(--color-border, #e2e8f0);
  margin-bottom: 20px;
}
.answer-label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-primary, #3b82f6);
  margin-bottom: 8px;
}
.answer-text {
  font-size: 0.9375rem;
  line-height: 1.7;
  white-space: pre-wrap;
}
.sources-area {
  margin-top: 8px;
}
.sources-title {
  font-size: 0.9375rem;
  font-weight: 600;
  margin: 0 0 12px;
}
.source-item {
  padding: 12px 16px;
  border: 1px solid var(--color-border, #e2e8f0);
  border-radius: 8px;
  margin-bottom: 8px;
  background: var(--color-surface, #fff);
}
.source-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.source-file {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-text-muted, #64748b);
}
.source-score {
  font-size: 0.75rem;
  padding: 2px 8px;
  border-radius: 12px;
  background: #dbeafe;
  color: #1d4ed8;
}
.source-snippet {
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--color-text, #1e293b);
  margin: 0;
}
</style>
