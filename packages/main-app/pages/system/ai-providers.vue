<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { providerPresets } from "~/config/ai-provider-presets";

definePageMeta({ middleware: ["auth"] });

const api = useApi();
const { can } = usePermission();


/** 供应商数据接口 */
interface Provider {
  id: string;
  name: string;
  type: string;
  provider: string;
  model: string;
  apiBase: string;
  apiKey?: string | null;
  description?: string | null;
  params: string;
  isDefault: boolean;
  enabled: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

const providers = ref<Provider[]>([]);
const loading = ref(true);
const modalOpen = ref(false);
const editingId = ref<string | null>(null);
const saving = ref(false)
const providerStatus = ref<Record<string, { online: boolean; latencyMs: number; testedAt: string }>>({})
const testingProvider = ref<string | null>(null)
const selectedPresetId = ref("")
const searchQuery = ref("")
const filterProvider = ref("all");
const showApiKey = ref<Record<string, boolean>>({});
const deleteConfirmId = ref<string | null>(null);

const providerTypes = [
  { value: "openai", label: "OpenAI 兼容", icon: "i-lucide-sparkles" },
  { value: "ollama", label: "Ollama", icon: "i-lucide-hard-drive" },
  { value: "azure", label: "Azure OpenAI", icon: "i-lucide-cloud" },
  { value: "custom", label: "自定义", icon: "i-lucide-puzzle" },
];

const form = ref({
  name: "",
  provider: "openai",
  model: "",
  apiBase: "",
  apiKey: "",
  description: "",
  params: "{}",
  enabled: true,
  sortOrder: 0,
});

const formErrors = ref<Record<string, string>>({});

// 排序后的列表
// 搜索过滤与排序后的列表
const filteredSortedProviders = computed(() => {
  let list = [...providers.value];
  // 按供应商类型筛选
  if (filterProvider.value !== "all") {
    list = list.filter((p) => p.provider === filterProvider.value);
  }
  // 按搜索关键词筛选（名称、模型、端点、描述）
  const q = searchQuery.value.trim().toLowerCase();
  if (q) {
    list = list.filter((p) =>
      p.name.toLowerCase().includes(q) ||
      p.model.toLowerCase().includes(q) ||
      p.apiBase.toLowerCase().includes(q) ||
      (p.description ?? "").toLowerCase().includes(q)
    );
  }
  return list.sort((a, b) => b.sortOrder - a.sortOrder);
});

function openAddModal() {
  editingId.value = null;
  form.value = {
    name: "",
    provider: "openai",
    model: "",
    apiBase: "",
    apiKey: "",
    description: "",
    params: "{}",
    enabled: true,
    sortOrder: 0,
  };
  formErrors.value = {};
  modalOpen.value = true;
}

function openEditModal(provider: Provider) {
  editingId.value = provider.id;
  form.value = {
    name: provider.name,
    provider: provider.provider,
    model: provider.model,
    apiBase: provider.apiBase,
    apiKey: "",
    description: provider.description ?? "",
    params: provider.params,
    enabled: provider.enabled,
    sortOrder: provider.sortOrder,
  };
  formErrors.value = {};
  modalOpen.value = true;
}

function validateForm(): boolean {
  const errors: Record<string, string> = {};
  if (!form.value.name.trim()) errors.name = "请输入供应商名称";
  if (!form.value.model.trim()) errors.model = "请输入模型名称";
  if (!form.value.apiBase.trim()) errors.apiBase = "请输入 API 端点";
  if (form.value.params) {
    try { JSON.parse(form.value.params); }
    catch { errors.params = "JSON 格式无效"; }
  }
  formErrors.value = errors;
  return Object.keys(errors).length === 0;
}

async function saveProvider() {
  if (!validateForm()) return;
  saving.value = true;
  try {
    if (editingId.value) {
      await api.put(`/api/ai-providers/${editingId.value}`, form.value);
    } else {
      await api.post("/api/ai-providers", form.value);
    }
    modalOpen.value = false;
    await loadProviders();
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("保存供应商失败:", msg);
  } finally { saving.value = false; }
}

async function loadProviders() {
  loading.value = true;
  try {
    providers.value = await api.get<Provider[]>("/api/ai-providers");
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("加载供应商列表失败:", msg);
  } finally { loading.value = false; }
}

async function toggleEnabled(provider: Provider) {
  await api.put(`/api/ai-providers/${provider.id}/toggle`);
  await loadProviders();
}

async function setDefault(provider: Provider) {
  await api.put(`/api/ai-providers/${provider.id}/default`);
  await loadProviders();
}

async function deleteProvider(id: string) {
  try {
    await api.delete(`/api/ai-providers/${id}`);
    deleteConfirmId.value = null;
    await loadProviders();
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("删除失败:", msg);
  }
}


// 测试供应商连接
async function testConnection(providerId: string) {
  testingProvider.value = providerId
  try {
    const result = await api.get(`/api/ai-providers/${providerId}/test`)
    providerStatus.value[providerId] = {
      online: result.online,
      latencyMs: result.latencyMs,
      testedAt: result.testedAt,
    }
  } catch {
    providerStatus.value[providerId] = {
      online: false,
      latencyMs: 0,
      testedAt: new Date().toISOString(),
    }
  } finally {
    testingProvider.value = null
  }
}

// 拖拽排序：HTML5 Drag &amp; Drop
const dragIndex = ref<number | null>(null)

function onDragStart(idx: number, event: DragEvent) {
  dragIndex.value = idx
  event.dataTransfer!.effectAllowed = "move"
  event.dataTransfer!.setData("text/plain", String(idx))
  if (event.target instanceof HTMLElement) event.target.classList.add("opacity-50")
}

function onDragEnd(event: DragEvent) {
  dragIndex.value = null
  if (event.target instanceof HTMLElement) event.target.classList.remove("opacity-50")
}

function onDragOver(event: DragEvent) {
  event.preventDefault()
  event.dataTransfer!.dropEffect = "move"
}

async function onDrop(targetIdx: number) {
  if (dragIndex.value === null || dragIndex.value === targetIdx) return
  const newOrder = [...filteredSortedProviders.value]
  const [moved] = newOrder.splice(dragIndex.value, 1)
  newOrder.splice(targetIdx, 0, moved)
  const ids = newOrder.map((p) => p.id)
  await api.put("/api/ai-providers/reorder", { ids })
  await loadProviders()
}

// 应用预设：自动填充表单字段

function onPresetChange() {
  if (selectedPresetId.value) applyPreset(selectedPresetId.value)
}
function applyPreset(presetId: string) {
  const preset = providerPresets.find((p) => p.id === presetId);
  if (!preset) return;
  form.value.name = preset.name;
  form.value.provider = preset.provider;
  form.value.model = preset.model;
  form.value.apiBase = preset.apiBase;
  form.value.params = preset.params;
  form.value.description = preset.description;
}
// 复制供应商
async function cloneProvider(providerId: string) {
  try {
    await api.post(`/api/ai-providers/${providerId}/clone`)
    await loadProviders()
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('复制失败:', msg)
  }
}

function getTypeBadgeClass(type: string): string {
  return type === "BUILTIN"
    ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"
    : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300";
}

function getProviderIcon(provider: string): string {
  const found = providerTypes.find((p) => p.value === provider);
  return found?.icon ?? "i-lucide-server";
}

function getProviderLabel(provider: string): string {
  const found = providerTypes.find((p) => p.value === provider);
  return found?.label ?? provider;
}


function openDocs() {
  if (typeof window !== "undefined") {
    window.open("https://ccswitch.lovable.app/docs?section=providers&item=add", "_blank")
  }
}

onMounted(loadProviders);
</script>

<template>
  <div class="p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">AI 供应商管理</h1>
        <p class="text-sm text-gray-500 mt-1 dark:text-gray-400">
          管理模型供应商、API 密钥和模型参数配置
        </p>
      </div>
      <UButton v-if="can('ai:provider:create', 'ai')" color="primary" icon="i-lucide-plus" @click="openAddModal">
        添加供应商
      </UButton>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-3">
      <USkeleton v-for="i in 3" :key="i" class="h-24 w-full" aria-hidden="true" />
    </div>

    <!-- Empty (cc-switch 风格) -->
    <div
      v-else-if="providers.length === 0"
      class="flex flex-col items-center justify-center py-20 text-center"
    >
      <div class="mb-6 flex h-24 w-24 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
        <span class="i-lucide-plug-zap text-5xl text-gray-400 dark:text-gray-500" aria-hidden="true" />
      </div>
      <h3 class="mb-2 text-xl font-semibold text-gray-900 dark:text-white">还没有模型供应商</h3>
      <p class="mb-6 max-w-sm text-sm text-gray-500 dark:text-gray-400">
        添加 LLM 供应商以连接 AI 模型服务。支持 OpenAI、Ollama、DeepSeek 等主流平台，也可通过 OpenAPI 兼容接口接入自定义模型。
      </p>
      <div class="flex gap-3">
        <UButton
          v-if="can('ai:provider:create', 'ai')"
          color="primary"
          icon="i-lucide-plus"
          @click="openAddModal"
        >
          添加第一个供应商
        </UButton>
        <UButton
          variant="outline"
          icon="i-lucide-book-open"
          @click="openDocs"
        >
          查看文档
        </UButton>
      </div>
    </div>

    <template v-else>
        <!-- Search & Filter -->
    <div class="flex items-center gap-3 mb-4">
      <UInput
        v-model="searchQuery"
        icon="i-lucide-search"
        placeholder="搜索供应商名称、模型、端点..."
        class="flex-1 max-w-md"
        size="sm"
      />
      <div class="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
        <UButton
          v-for="tab in [
            { value: 'all', label: '全部' },
            { value: 'openai', label: 'OpenAI 兼容' },
            { value: 'ollama', label: 'Ollama' },
            { value: 'azure', label: 'Azure' },
            { value: 'custom', label: '自定义' },
          ]"
          :key="tab.value"
          :variant="filterProvider === tab.value ? 'solid' : 'ghost'"
          :color="filterProvider === tab.value ? 'primary' : 'gray'"
          size="xs"
          @click="filterProvider = tab.value"
        >
          {{ tab.label }}
        </UButton>
      </div>
    </div>

    <!-- Provider Cards -->
    <div class="space-y-3">
      <div
        v-for="(provider, index) in filteredSortedProviders" :key="provider.id" draggable="true" @dragstart="onDragStart(index, $event)" @dragend="onDragEnd($event)" @dragover="onDragOver($event)" @drop="onDrop(index)"
        :class="[
          'relative rounded-xl border p-4 transition-all duration-200 group',
          provider.isDefault
            ? 'border-primary-500 bg-primary-50/30 dark:border-primary-400 dark:bg-primary-950/20 hover:shadow-md'
            : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800/50 hover:shadow-md',
          !provider.enabled ? 'opacity-60' : '',
        ]"
        role="region"
        :aria-label="`${provider.name} 供应商配置`"
      >
        <div class="flex items-start gap-4">
                      <!-- Status Indicator -->
            <div class="absolute top-3 right-3 flex items-center gap-1">
              <span
                v-if="providerStatus[provider.id]"
                :class="[
                  'inline-block h-2.5 w-2.5 rounded-full',
                  providerStatus[provider.id].online ? 'bg-green-500' : 'bg-red-500',
                ]"
                :title="providerStatus[provider.id].online ? `在线 (${providerStatus[provider.id].latencyMs}ms)` : `离线`"
              />
              <span v-else class="inline-block h-2.5 w-2.5 rounded-full bg-gray-300 dark:bg-gray-600" title="未测试" />
            </div>

            <!-- Provider Icon -->
          <div
            :class="[
              'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-100/60 dark:bg-primary-900/30',
              provider.enabled ? 'bg-primary-100/60 dark:bg-primary-900/30' : 'bg-gray-50 dark:bg-gray-800',
            ]"
          >
            <span :class="[getProviderIcon(provider.provider), 'text-lg text-gray-600 dark:text-gray-300']" />
          </div>

          <!-- Info -->
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-semibold text-gray-900 dark:text-white truncate">
                {{ provider.name }}
              </span>
              <span
                :class="[
                  'rounded-full px-2 py-0.5 text-xs font-medium shrink-0',
                  getTypeBadgeClass(provider.type),
                ]"
              >
                {{ provider.type === "BUILTIN" ? "内置" : "自定义" }}
              </span>
              <span
                v-if="provider.isDefault"
                class="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 shrink-0"
              >
                <span class="i-lucide-star h-3 w-3" /> 默认
              </span>
            </div>

            <div class="mt-1 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span class="font-mono text-xs">{{ getProviderLabel(provider.provider) }} · {{ provider.model }}</span>
            </div>

            <div class="mt-1 font-mono text-xs text-gray-400 dark:text-gray-500 truncate">
              {{ provider.apiBase }}
            </div>

            <div
              v-if="provider.description"
              class="mt-1 text-xs text-gray-400 dark:text-gray-500 truncate"
            >
              {{ provider.description }}
            </div>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <!-- Default -->
            <UTooltip :text="provider.isDefault ? '当前默认' : '设为默认'" :delay-duration="300">
              <UButton
                :icon="provider.isDefault ? 'i-lucide-star' : 'i-lucide-star'"
                :variant="provider.isDefault ? 'solid' : 'ghost'"
                :color="provider.isDefault ? 'amber' : 'gray'"
                size="xs"
                :aria-label="provider.isDefault ? '当前默认供应商' : '设为默认供应商'"
                @click="setDefault(provider)"
              />
            </UTooltip>

            <!-- Enabled Toggle -->
            <UTooltip :text="provider.enabled ? '已启用' : '已禁用'" :delay-duration="300">
              <UButton
                :icon="provider.enabled ? 'i-lucide-toggle-right' : 'i-lucide-toggle-left'"
                :color="provider.enabled ? 'primary' : 'gray'"
                variant="ghost"
                size="xs"
                :aria-label="provider.enabled ? '禁用供应商' : '启用供应商'"
                @click="toggleEnabled(provider)"
              />
            </UTooltip>
                        <!-- 测试连接 -->
            <UTooltip text="测试连接" :delay-duration="300">
              <UButton
                icon="i-lucide-plug"
                variant="ghost"
                color="gray"
                size="xs"
                :loading="testingProvider === provider.id"
                aria-label="测试连接"
                @click="testConnection(provider.id)"
              />
            </UTooltip>

            <!-- Clone -->
            <UTooltip text="复制供应商" :delay-duration="300">
              <UButton icon="i-lucide-copy" variant="ghost" color="gray" size="xs" aria-label="复制供应商" @click="cloneProvider(provider.id)" />
            </UTooltip>

            <!-- Edit -->
            <UButton
              icon="i-lucide-pencil"
              variant="ghost"
              color="gray"
              size="xs"
              aria-label="编辑供应商"
              @click="openEditModal(provider)"
            />

            <!-- Delete -->
            <UTooltip
              :text="provider.type === 'BUILTIN' ? '内置供应商不可删除' : '删除供应商'"
              :delay-duration="300"
            >
              <UButton
                icon="i-lucide-trash-2"
                variant="ghost"
                color="red"
                size="xs"
                :disabled="provider.type === 'BUILTIN'"
                :aria-label="`删除 ${provider.name}`"
                @click="deleteConfirmId = provider.id"
              />
            </UTooltip>
          </div>
        </div>
      </div>
    </div>

    </template>

    <!-- Add / Edit Modal -->
    <UModal
      v-model="modalOpen"
      :title="editingId ? '编辑供应商' : '添加供应商'"
      :ui="{ width: 'sm:max-w-lg' }"
    >
      <template #body>
        <div class="space-y-4">
                    <!-- Preset Selector -->
          <UFormGroup v-if="!editingId" label="快速预设">
            <USelect
              v-model="selectedPresetId"
              :options="[{ value: '', label: '手动输入（不使用预设）' }, ...providerPresets.map(p => ({ value: p.id, label: `${p.icon} ${p.name} — ${p.description}` }))]"
              placeholder="选择一个预设模板自动填充..."
              @update:model-value="onPresetChange"
            />
          </UFormGroup>

          <!-- Name -->
          <UFormGroup label="供应商名称" required :error="formErrors.name">
            <UInput v-model="form.name" placeholder="例如：生产环境 GPT-4o" />
          </UFormGroup>

          <!-- Provider Type -->
          <UFormGroup label="供应商类型" required>
            <USelect
              v-model="form.provider"
              :options="providerTypes.map((t) => ({ value: t.value, label: t.label }))"
              :disabled="editingId !== null"
            />
          </UFormGroup>

          <!-- Model -->
          <UFormGroup label="模型名称" required :error="formErrors.model">
            <UInput v-model="form.model" placeholder="例如：gpt-4o-mini / qwen2.5:latest" />
          </UFormGroup>

          <!-- API Base -->
          <UFormGroup label="API 端点" required :error="formErrors.apiBase">
            <UInput v-model="form.apiBase" placeholder="https://api.openai.com/v1" />
          </UFormGroup>

          <!-- API Key -->
          <UFormGroup label="API Key" :help="editingId ? '留空则不修改已存储的 Key' : ''">
            <UInput v-model="form.apiKey" type="password" placeholder="sk-..." />
          </UFormGroup>

          <!-- Params -->
          <UFormGroup label="扩展参数 (JSON)" :error="formErrors.params">
            <UTextarea
              v-model="form.params"
              :rows="3"
              placeholder='{"temperature": 0.7, "maxTokens": 4096}'
              class="font-mono text-xs"
            />
          </UFormGroup>

          <!-- Description -->
          <UFormGroup label="备注描述">
            <UTextarea v-model="form.description" :rows="2" placeholder="可选的备注说明" />
          </UFormGroup>
        </div>
      </template>

      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" @click="modalOpen = false">取消</UButton>
          <UButton color="primary" :loading="saving" @click="saveProvider">
            {{ editingId ? "保存修改" : "添加供应商" }}
          </UButton>
        </div>
      </template>
    </UModal>

    <!-- Delete Confirm Modal -->
    <UModal
      :model-value="!!deleteConfirmId" @update:model-value="(v) => { if (!v) deleteConfirmId = null }"
      title="确认删除"
      :ui="{ width: 'sm:max-w-md' }"
    >
      <template #body>
        <p class="text-gray-600 dark:text-gray-300">
          确定要删除该供应商吗？此操作不可撤销。
        </p>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" @click="deleteConfirmId = null">取消</UButton>
          <UButton color="red" @click="deleteProvider(deleteConfirmId!)">确认删除</UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>
