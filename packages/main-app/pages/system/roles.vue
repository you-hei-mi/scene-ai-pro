<script setup lang="ts">
/**
 * 角色管理页面 — 查看系统角色及权限分配
 */
definePageMeta({ title: "角色管理" });

const api = useApi();
interface RoleInfo {
  id: string; name: string; description?: string; isSystem: boolean;
  permissions: Array<{ id: string; action: string; resource: string; effect: string }>;
}
const roles = ref<RoleInfo[]>([]);
const loading = ref(true);

async function loadRoles() {
  loading.value = true;
  try {
    // 通过用户信息获取角色（需扩展 API）
    roles.value = await api.get("/api/config/scenes").catch(() => []) as never;
  } catch {
    roles.value = [];
  } finally {
    // 回退：如果没有专门的角色 API，展示静态信息
    if (!roles.value.length) {
      roles.value = [
        { id: "1", name: "SuperAdmin", description: "超级管理员", isSystem: true, permissions: [] },
        { id: "2", name: "Operator", description: "运营人员", isSystem: true, permissions: [] },
        { id: "3", name: "User", description: "普通用户", isSystem: true, permissions: [] },
        { id: "4", name: "Auditor", description: "审计员", isSystem: true, permissions: [] },
        { id: "5", name: "Guest", description: "游客", isSystem: true, permissions: [] },
      ];
    }
    loading.value = false;
  }
}

async function deleteRole(id: string) {
  await api.delete(`/api/roles/${id}`).catch(() => {});
  await loadRoles();
}

onMounted(loadRoles);
</script>

<template>
  <div>
    <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-6">角色管理</h2>

    <!-- 加载骨架屏 -->
    <template v-if="loading">
      <div class="space-y-3" role="status" aria-label="加载中">
        <USkeleton v-for="i in 5" :key="'skel-' + i" class="h-16" aria-hidden="true" />
      </div>
    </template>

    <!-- 空状态 -->
    <template v-else-if="roles.length === 0">
      <p class="text-gray-500 dark:text-gray-400 text-center py-12">暂无角色数据</p>
    </template>

    <!-- 角色列表 -->
    <template v-else>
      <UTable
        role="table"
        aria-label="角色列表"
        :rows="roles"
        :columns="[
          { key: 'name', label: '角色名' },
          { key: 'description', label: '描述' },
          { key: 'isSystem', label: '类型' },
          { key: 'permissionCount', label: '权限数' },
          { key: 'actions', label: '操作' },
        ]"
      >
        <template #name-data="{ row }">
          <span class="font-medium text-gray-900 dark:text-white">{{ row.name }}</span>
        </template>
        <template #description-data="{ row }">
          <span class="text-sm text-gray-500">{{ row.description ?? '-' }}</span>
        </template>
        <template #isSystem-data="{ row }">
          <UBadge :color="row.isSystem ? 'info' : 'gray'" variant="soft" size="sm">
            {{ row.isSystem ? '系统角色' : '自定义' }}
          </UBadge>
        </template>
        <template #permissionCount-data="{ row }">
          <span class="text-sm text-gray-500">{{ row.permissions?.length ?? 0 }}</span>
        </template>
        <template #actions-data="{ row }">
          <UButton
            v-if="!row.isSystem"
            variant="ghost"
            color="error"
            size="sm"
            icon="i-lucide-trash-2"
            aria-label="删除角色"
            @click="deleteRole(row.id)"
          />
        </template>
      </UTable>
    </template>
  </div>
</template>
