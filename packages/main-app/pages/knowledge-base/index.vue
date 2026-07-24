<template>
  <div class="flex h-full flex-col" role="main" aria-label="知识库管理">
    <!-- 页头 -->
    <div class="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
      <div>
        <h1 class="text-xl font-semibold">知识库</h1>
        <p class="mt-1 text-sm opacity-60">管理 RAG 知识库与文档</p>
      </div>
      <UButton color="primary" aria-label="创建知识库" @click="showCreateModal = true">
        <UIcon name="i-lucide-plus" class="size-4" />
        <span class="ml-2">创建知识库</span>
      </UButton>
    </div>

    <!-- 加载骨架屏 -->
    <div v-if="loading" class="flex-1 p-6 space-y-4" role="status" aria-label="加载中">
      <div v-for="i in 3" :key="i" class="flex items-center gap-4 rounded-lg border border-[var(--color-border)] p-4" aria-hidden="true">
        <USkeleton class="size-10 rounded-lg" aria-hidden="true" />
        <div class="flex-1 space-y-2">
          <USkeleton class="h-5 w-1/3" aria-hidden="true" />
          <USkeleton class="h-4 w-2/3" aria-hidden="true" />
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else-if="knowledgeBases.length === 0" class="flex flex-1 items-center justify-center">
      <div class="text-center opacity-50">
        <UIcon name="i-lucide-library" class="mx-auto size-12 mb-3" />
        <p class="text-sm">暂无知识库，创建第一个开始使用</p>
      </div>
    </div>

    <!-- 知识库列表 -->
    <div v-else class="flex-1 overflow-y-auto p-6">
      <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="kb in knowledgeBases"
          :key="kb.id"
          class="cursor-pointer rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-5 transition-shadow hover:shadow-md"
          role="button"
          tabindex="0"
          :aria-label="`知识库 ${kb.name}`"
          @click="openKbDetail(kb)"
          @keydown.enter="openKbDetail(kb)"
        >
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-3">
              <div class="flex size-10 items-center justify-center rounded-lg bg-[var(--color-primary)]/10">
                <UIcon name="i-lucide-book-open" class="size-5 text-[var(--color-primary)]" />
              </div>
              <div>
                <h3 class="font-medium">{{ kb.name }}</h3>
                <p v-if="kb.description" class="mt-0.5 text-xs opacity-50">{{ kb.description }}</p>
              </div>
            </div>
            <UButton
              variant="ghost"
              color="error"
              size="sm"
              aria-label="删除知识库"
              @click.stop="confirmDeleteKb(kb)"
            >
              <UIcon name="i-lucide-trash-2" class="size-4" />
            </UButton>
          </div>
          <div class="mt-4 flex items-center gap-4 text-xs opacity-50">
            <span>{{ kb.documentCount ?? 0 }} 个文档</span>
            <span>{{ formatDate(kb.createdAt) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 创建知识库弹窗 -->
    <UModal v-model="showCreateModal" title="创建知识库">
      <template #body>
        <form @submit.prevent="createKb" class="space-y-4">
          <div>
            <label class="mb-1 block text-sm font-medium">名称</label>
            <UInput v-model="newKbName" placeholder="输入知识库名称" required autofocus />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium">描述（选填）</label>
            <UTextarea v-model="newKbDesc" placeholder="知识库用途说明" :rows="3" />
          </div>
          <div class="flex justify-end gap-3">
            <UButton variant="ghost" @click="showCreateModal = false">取消</UButton>
            <UButton type="submit" color="primary" :disabled="!newKbName.trim()" :loading="creating">创建</UButton>
          </div>
        </form>
      </template>
    </UModal>

    <!-- 知识库详情弹窗 -->
    <UModal v-model="showDetailModal" size="lg">
      <template #header>
        <div class="flex items-center gap-3">
          <UIcon name="i-lucide-book-open" class="size-5" />
          <span class="font-semibold">{{ selectedKb?.name }}</span>
        </div>
      </template>
      <template #body>
        <div v-if="selectedKb" class="space-y-4">
          <!-- 上传区域 -->
          <div
            class="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-[var(--color-border)] p-6 transition-colors hover:border-[var(--color-primary)]"
            role="button"
            aria-label="上传文档"
            @click="triggerFileInput"
            @keydown.enter="triggerFileInput"
            tabindex="0"
          >
            <UIcon name="i-lucide-upload" class="size-8 opacity-40" />
            <p class="text-sm opacity-60">点击上传 PDF / Word / Markdown / TXT</p>
            <p v-if="uploadingFile" class="text-xs text-[var(--color-primary)]">上传中...</p>
          </div>
          <input ref="fileInputRef" type="file" class="hidden" accept=".pdf,.docx,.md,.txt,.markdown" @change="handleFileUpload" />

          <!-- 文档列表 -->
          <div v-if="documentsLoading" class="text-center py-4" role="status">
            <USkeleton class="h-12 w-full" aria-hidden="true" />
          </div>
          <div v-else-if="documents.length === 0" class="py-4 text-center text-sm opacity-50">
            暂无文档，请上传文件
          </div>
          <div v-else class="space-y-2">
            <div
              v-for="doc in documents"
              :key="doc.id"
              class="flex items-center justify-between rounded-lg border border-[var(--color-border)] px-4 py-3"
            >
              <div class="flex items-center gap-3">
                <UIcon :name="fileIcon(doc.fileName)" class="size-5 opacity-50" />
                <div>
                  <p class="text-sm font-medium">{{ doc.fileName }}</p>
                  <p class="text-xs opacity-50">
                    {{ doc.status === "READY" ? `${doc.chunkCount} 个片段` : doc.status }}
                    · {{ formatDate(doc.createdAt) }}
                  </p>
                </div>
              </div>
              <UButton variant="ghost" color="error" size="sm" aria-label="删除文档" @click="deleteDoc(doc)">
                <UIcon name="i-lucide-x" class="size-4" />
              </UButton>
            </div>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
interface KB {
  id: string; name: string; description?: string;
  documentCount?: number; createdAt: string;
}
interface Doc {
  id: string; knowledgeBaseId: string; fileName: string; filePath: string;
  status: string; chunkCount: number; createdAt: string; updatedAt: string;
}

// 状态
const api = useApi();
const loading = ref(true);
const knowledgeBases = ref<KB[]>([]);
const showCreateModal = ref(false);
const creating = ref(false);
const newKbName = ref("");
const newKbDesc = ref("");

// 详情弹窗
const showDetailModal = ref(false);
const selectedKb = ref<KB | null>(null);
const documents = ref<Doc[]>([]);
const documentsLoading = ref(false);
const uploadingFile = ref(false);
const fileInputRef = ref<HTMLInputElement | null>(null);

// 加载知识库列表
async function loadKbList() {
  loading.value = true;
  try {
    knowledgeBases.value = await api.get("/api/knowledge-base") as KB[];
  } catch { /* 静默处理 */ }
  finally { loading.value = false; }
}

// 创建知识库
async function createKb() {
  if (!newKbName.value.trim()) return;
  creating.value = true;
  try {
    await api.post("/api/knowledge-base", { name: newKbName.value.trim(), description: newKbDesc.value.trim() });
    showCreateModal.value = false;
    newKbName.value = "";
    newKbDesc.value = "";
    await loadKbList();
  } catch { /* 静默处理 */ }
  finally { creating.value = false; }
}

// 确认删除知识库
async function confirmDeleteKb(kb: KB) {
  if (!confirm(`确定删除知识库「${kb.name}」及其所有文档吗？此操作不可撤销。`)) return;
  try {
    await api.delete(`/api/knowledge-base/${kb.id}`);
    await loadKbList();
  } catch { /* 静默处理 */ }
}

// 打开知识库详情
function openKbDetail(kb: KB) {
  selectedKb.value = kb;
  showDetailModal.value = true;
  loadDocuments(kb.id);
}

// 加载文档列表
async function loadDocuments(kbId: string) {
  documentsLoading.value = true;
  try {
    documents.value = await api.get(`/api/knowledge-base/${kbId}/documents`) as Doc[];
  } catch { /* 静默处理 */ }
  finally { documentsLoading.value = false; }
}

// 触发文件选择
function triggerFileInput() {
  fileInputRef.value?.click();
}

// 上传文件
async function handleFileUpload(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file || !selectedKb.value) return;
  uploadingFile.value = true;
  try {
    const formData = new FormData();
    formData.append("file", file);
    await api.upload(`/api/knowledge-base/${selectedKb.value.id}/documents`, formData);
    await loadDocuments(selectedKb.value.id);
    await loadKbList();
  } catch { /* 静默处理 */ }
  finally {
    uploadingFile.value = false;
    input.value = "";
  }
}

// 删除文档
async function deleteDoc(doc: Doc) {
  if (!confirm(`确定删除文档「${doc.fileName}」吗？`)) return;
  try {
    await api.delete(`/api/knowledge-base/${doc.knowledgeBaseId}/documents/${doc.id}`);
    if (selectedKb.value) await loadDocuments(selectedKb.value.id);
    await loadKbList();
  } catch { /* 静默处理 */ }
}

// 工具函数
function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function fileIcon(fileName: string): string {
  if (fileName.endsWith(".pdf")) return "i-lucide-file-text";
  if (fileName.endsWith(".docx")) return "i-lucide-file-text";
  if (fileName.endsWith(".md")) return "i-lucide-file-code";
  return "i-lucide-file";
}

// 初始化
loadKbList();
</script>
