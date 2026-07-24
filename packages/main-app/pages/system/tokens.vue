<script setup lang="ts">
/**
 * Token 管理页面 — 列出、生成、吊销离线 Token
 */
definePageMeta({ title: "Token 管理" });

const api = useApi();
interface TokenInfo {
  id: string; userId: string; tokenHash: string; lastUsedAt?: string;
  revokedAt?: string; expiresAt?: string; createdAt: string;
}
const tokens = ref<TokenInfo[]>([]);
const loading = ref(true);
const newToken = ref("");
const showNewToken = ref(false);

async function loadTokens() {
  loading.value = true;
  try {
    tokens.value = await api.get("/api/token/list");
  } catch {
    tokens.value = [];
  } finally {
    loading.value = false;
  }
}

async function generateToken() {
  const data = await api.post<{ token: string }>("/api/token/generate");
  newToken.value = data.token;
  showNewToken.value = true;
  await loadTokens();
}

async function revokeToken(id: string) {
  await api.delete(`/api/token/revoke?id=${id}`);
  await loadTokens();
}

onMounted(loadTokens);
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Token 管理</h2>
      <UButton icon="i-lucide-plus" size="sm" aria-label="生成新 Token" @click="generateToken">
        生成 Token
      </UButton>
    </div>

    <!-- 新 Token 弹窗 -->
    <UModal v-model:open="showNewToken" title="新 Token 已生成">
      <template #body>
        <p class="text-sm text-gray-500 mb-3">Token 明文仅在本次显示，请立即复制保存：</p>
        <div class="bg-gray-100 dark:bg-gray-800 rounded-lg p-3 font-mono text-sm break-all select-all">
          {{ newToken }}
        </div>
      </template>
      <template #footer>
        <UButton @click="showNewToken = false">我已保存</UButton>
      </template>
    </UModal>

    <!-- 加载骨架屏 -->
    <template v-if="loading">
      <div class="space-y-3" role="status" aria-label="加载中">
        <USkeleton v-for="i in 5" :key="'skel-' + i" class="h-16" aria-hidden="true" />
      </div>
    </template>

    <!-- 空状态 -->
    <template v-else-if="tokens.length === 0">
      <p class="text-gray-500 dark:text-gray-400 text-center py-12">暂无可管理的 Token</p>
    </template>

    <!-- Token 列表 -->
    <template v-else>
      <UTable
        role="table"
        aria-label="Token 列表"
        :rows="tokens"
        :columns="[
          { key: 'tokenHash', label: 'Token 哈希' },
          { key: 'status', label: '状态' },
          { key: 'lastUsedAt', label: '最后使用' },
          { key: 'createdAt', label: '创建时间' },
          { key: 'actions', label: '操作' },
        ]"
      >
        <template #tokenHash-data="{ row }">
          <span class="text-xs text-gray-500 font-mono">{{ row.tokenHash?.slice(0, 16) }}...</span>
        </template>
        <template #status-data="{ row }">
          <UBadge :color="row.revokedAt ? 'error' : 'success'" variant="soft" size="sm">
            {{ row.revokedAt ? '已吊销' : '有效' }}
          </UBadge>
        </template>
        <template #lastUsedAt-data="{ row }">
          <span class="text-sm text-gray-500">{{ row.lastUsedAt ? new Date(row.lastUsedAt).toLocaleString("zh-CN") : '从未使用' }}</span>
        </template>
        <template #createdAt-data="{ row }">
          <span class="text-sm text-gray-500">{{ new Date(row.createdAt).toLocaleString("zh-CN") }}</span>
        </template>
        <template #actions-data="{ row }">
          <UButton
            v-if="!row.revokedAt"
            variant="ghost"
            color="error"
            size="sm"
            aria-label="吊销 Token"
            @click="revokeToken(row.id)"
          >
            吊销
          </UButton>
        </template>
      </UTable>
    </template>
  </div>
</template>
