<script setup lang="ts">
/**
 * 审计日志页面 — 查看、筛选操作审计记录
 */
definePageMeta({ title: "审计日志" });

const api = useApi();
interface AuditLog {
  id: string; action: string; userId: string; resourceId?: string;
  durationMs?: number; ip?: string; userAgent?: string; statusCode: number; createdAt: string;
}
const logs = ref<AuditLog[]>([]);
const loading = ref(true);
const page = ref(1);
const totalPages = ref(1);
const filterAction = ref("");
const filterUserId = ref("");

async function loadLogs() {
  loading.value = true;
  try {
    const data = await api.get<{ logs: AuditLog[]; total: number; page: number; pageSize: number }>("/api/audit/logs", {
      page: page.value,
      pageSize: 20,
      ...(filterAction.value ? { action: filterAction.value } : {}),
      ...(filterUserId.value ? { userId: filterUserId.value } : {}),
    });
    logs.value = data.logs ?? [];
    totalPages.value = Math.ceil((data.total ?? 0) / 20);
  } catch {
    logs.value = [];
  } finally {
    loading.value = false;
  }
}

const columns = [
  { key: "action", label: "操作" },
  { key: "userId", label: "用户" },
  { key: "statusCode", label: "状态码" },
  { key: "durationMs", label: "耗时" },
  { key: "ip", label: "IP" },
  { key: "createdAt", label: "时间" },
];

onMounted(loadLogs);
watch([page, filterAction, filterUserId], loadLogs);
</script>

<template>
  <div>
    <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-6">审计日志</h2>

    <!-- 筛选栏 -->
    <div class="flex flex-wrap gap-3 mb-4">
      <UInput v-model="filterAction" placeholder="操作筛选..." class="w-48" size="sm" aria-label="按操作筛选" />
      <UInput v-model="filterUserId" placeholder="用户ID筛选..." class="w-48" size="sm" aria-label="按用户筛选" />
    </div>

    <!-- 加载骨架屏 -->
    <template v-if="loading">
      <div class="space-y-3" role="status" aria-label="加载中">
        <USkeleton v-for="i in 8" :key="'skel-' + i" class="h-10" aria-hidden="true" />
      </div>
    </template>

    <!-- 空状态 -->
    <template v-else-if="logs.length === 0">
      <p class="text-gray-500 dark:text-gray-400 text-center py-12">暂无审计记录</p>
    </template>

    <!-- 表格 -->
    <template v-else>
      <div class="overflow-x-auto">
        <UTable role="table" aria-label="审计日志列表" :rows="logs" :columns="columns">
          <template #action-data="{ row }">
            <span class="text-sm text-gray-900 dark:text-white max-w-[200px] truncate block">{{ row.action }}</span>
          </template>
          <template #userId-data="{ row }">
            <span class="text-xs text-gray-500 font-mono">{{ row.userId?.slice(0, 8) }}...</span>
          </template>
          <template #statusCode-data="{ row }">
            <UBadge :color="row.statusCode >= 400 ? 'error' : 'success'" variant="soft" size="sm">
              {{ row.statusCode }}
            </UBadge>
          </template>
          <template #durationMs-data="{ row }">
            <span class="text-sm text-gray-500">{{ row.durationMs ? row.durationMs + 'ms' : '-' }}</span>
          </template>
          <template #ip-data="{ row }">
            <span class="text-xs text-gray-500 font-mono">{{ row.ip ?? '-' }}</span>
          </template>
          <template #createdAt-data="{ row }">
            <span class="text-sm text-gray-500">{{ new Date(row.createdAt).toLocaleString("zh-CN") }}</span>
          </template>
        </UTable>
      </div>

      <!-- 分页 -->
      <div class="flex items-center justify-between mt-4">
        <span class="text-sm text-gray-500">共 {{ totalPages }} 页</span>
        <div class="flex gap-2">
          <UButton variant="ghost" size="sm" :disabled="page <= 1" @click="page--" aria-label="上一页">上一页</UButton>
          <UButton variant="ghost" size="sm" :disabled="page >= totalPages" @click="page++" aria-label="下一页">下一页</UButton>
        </div>
      </div>
    </template>
  </div>
</template>
