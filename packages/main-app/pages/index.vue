<script setup lang="ts">
/**
 * 仪表盘页面 — 系统概览 + 最近操作审计
 */
definePageMeta({ title: "仪表盘" });

const api = useApi();
const { isAuthenticated, token } = useAuth();

interface DashboardStats {
  totalSubApps: number;
  totalSkills: number;
  totalDocs: number;
  totalUsers: number;
}

const stats = ref<DashboardStats | null>(null);
const recentLogs = ref<Array<{ id: string; action: string; userId: string; statusCode: number; createdAt: string }>>([]);
const loading = ref(true);

async function loadData() {
  if (!token.value) {
    loading.value = false;
    return;
  }
  loading.value = true;
  try {
    // 并行获取仪表盘数据，含知识库统计和用户统计
    const [scenesData, skillsData, logsData] = await Promise.all([
      api.get<unknown[]>("/api/scenes").catch(() => []),
      api.get<unknown[]>("/api/skills").catch(() => []),
      api.get<{ logs: typeof recentLogs.value }>("/api/audit/logs", { page: 1, pageSize: 10 }).catch(() => ({ logs: [] })),
    ]);
    const [kbStats, userStats] = await Promise.all([
      api.get<{ totalDocs: number }>("/api/knowledge-base/stats").catch(() => ({ totalDocs: 0 })),
      api.get<{ totalUsers: number }>("/api/users/stats").catch(() => ({ totalUsers: 0 })),
    ]);
    stats.value = {
      totalSubApps: (scenesData as unknown[]).length,
      totalSkills: (skillsData as unknown[]).length,
      totalDocs: kbStats.totalDocs,
      totalUsers: userStats.totalUsers,
    };
    recentLogs.value = (logsData as { logs: typeof recentLogs.value }).logs ?? [];
  } finally {
    loading.value = false;
  }
}

onMounted(loadData);

/** 加载状态骨架屏 */
function skeletonBlock(w: string) {
  return { width: w, height: "24px" };
}
</script>

<template>
  <div>
    <!-- 未登录引导 -->
    <div v-if="!isAuthenticated" class="flex flex-col items-center justify-center py-20 text-center">
      <UIcon name="i-lucide-shield" class="size-16 text-gray-300 dark:text-gray-600 mb-4" />
      <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-2">欢迎使用 Scene AI</h2>
      <p class="text-gray-500 dark:text-gray-400 mb-6">私有化场景 AI 应用快速搭建平台</p>
      <UButton to="/login" size="lg">前往登录</UButton>
    </div>

    <template v-else>
      <!-- 统计卡片 -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <!-- 骨架屏 -->
        <template v-if="loading">
          <div
            v-for="i in 4"
            :key="'skel-' + i"
            class="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-5"
            role="status"
            aria-label="加载中"
          >
            <USkeleton class="mb-3" :ui="skeletonBlock('80px')" aria-hidden="true" />
            <USkeleton :ui="skeletonBlock('40px')" aria-hidden="true" />
          </div>
        </template>
        <!-- 真实数据 -->
        <template v-else>
          <UCard>
            <template #header>
              <span class="text-sm text-gray-500 dark:text-gray-400">子应用数</span>
            </template>
            <span class="text-3xl font-bold text-gray-900 dark:text-white">{{ stats?.totalSubApps ?? 0 }}</span>
          </UCard>
          <UCard>
            <template #header>
              <span class="text-sm text-gray-500 dark:text-gray-400">Skill 数</span>
            </template>
            <span class="text-3xl font-bold text-gray-900 dark:text-white">{{ stats?.totalSkills ?? 0 }}</span>
          </UCard>
          <UCard>
            <template #header>
              <span class="text-sm text-gray-500 dark:text-gray-400">文档数</span>
            </template>
            <span class="text-3xl font-bold text-gray-900 dark:text-white">{{ stats?.totalDocs ?? 0 }}</span>
          </UCard>
          <UCard>
            <template #header>
              <span class="text-sm text-gray-500 dark:text-gray-400">用户数</span>
            </template>
            <span class="text-3xl font-bold text-gray-900 dark:text-white">{{ stats?.totalUsers ?? 0 }}</span>
          </UCard>
        </template>
      </div>

      <!-- 最近操作审计 -->
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="font-semibold text-gray-900 dark:text-white">最近操作</h2>
            <UButton to="/system/audit" variant="link" size="sm">查看全部</UButton>
          </div>
        </template>

        <template v-if="loading">
          <div class="space-y-3" role="status" aria-label="加载中">
            <USkeleton v-for="i in 5" :key="'skel-row-' + i" :ui="skeletonBlock('100%')" aria-hidden="true" />
          </div>
        </template>

        <template v-else-if="recentLogs.length === 0">
          <p class="text-gray-500 dark:text-gray-400 text-center py-8">暂无操作记录</p>
        </template>

        <template v-else>
          <UTable
            role="table"
            aria-label="最近操作日志"
            :rows="recentLogs"
            :columns="[
              { key: 'action', label: '操作' },
              { key: 'userId', label: '用户' },
              { key: 'statusCode', label: '状态码' },
              { key: 'createdAt', label: '时间' },
            ]"
          >
            <template #action-data="{ row }">
              <span class="text-sm text-gray-900 dark:text-white">{{ row.action }}</span>
            </template>
            <template #userId-data="{ row }">
              <span class="text-sm text-gray-500 font-mono">{{ row.userId?.slice(0, 8) }}...</span>
            </template>
            <template #statusCode-data="{ row }">
              <UBadge :color="row.statusCode >= 400 ? 'error' : 'success'" variant="soft" size="sm">
                {{ row.statusCode }}
              </UBadge>
            </template>
            <template #createdAt-data="{ row }">
              <span class="text-sm text-gray-500">{{ new Date(row.createdAt).toLocaleString("zh-CN") }}</span>
            </template>
          </UTable>
        </template>
      </UCard>
    </template>
  </div>
</template>
