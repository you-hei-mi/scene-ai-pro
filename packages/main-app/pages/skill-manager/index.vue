<script setup lang="ts">
/**
 * Skill 管理列表页面
 * 查看、启用/禁用、删除已注册的 Skill
 */
definePageMeta({ title: "Skill 管理" });

const api = useApi();
const skills = ref<Array<{ id: string; name: string; operationId: string; description?: string; priority: number; enabled: boolean; createdAt: string }>>([]);
const loading = ref(true);

async function loadSkills() {
  loading.value = true;
  try {
    skills.value = await api.get("/api/skills");
  } catch {
    skills.value = [];
  } finally {
    loading.value = false;
  }
}

async function toggleSkill(id: string) {
  await api.put(`/api/skills/${id}/toggle`);
  await loadSkills();
}

async function deleteSkill(id: string) {
  await api.delete(`/api/skills/${id}`);
  await loadSkills();
}

onMounted(loadSkills);
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-lg font-semibold text-gray-900 dark:text-white">已注册 Skill</h2>
      <UButton to="/skill-manager/register" icon="i-lucide-plus" size="sm" aria-label="注册新 Skill">
        注册 Skill
      </UButton>
    </div>

    <!-- 加载骨架屏 -->
    <template v-if="loading">
      <div class="space-y-3" role="status" aria-label="加载中">
        <USkeleton v-for="i in 5" :key="'skel-' + i" class="h-16"  aria-hidden="true" />
      </div>
    </template>

    <!-- 空状态 -->
    <template v-else-if="skills.length === 0">
      <p class="text-gray-500 dark:text-gray-400 text-center py-12">暂无已注册的 Skill</p>
    </template>

    <!-- Skill 列表 -->
    <template v-else>
      <div class="space-y-2">
        <div
          v-for="skill in skills"
          :key="skill.id"
          class="flex items-center justify-between bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-4"
        >
          <div class="flex-1 min-w-0 mr-4">
            <div class="flex items-center gap-2">
              <span class="font-medium text-gray-900 dark:text-white truncate">{{ skill.name }}</span>
              <UBadge :color="skill.enabled ? 'success' : 'error'" variant="soft" size="sm">
                {{ skill.enabled ? '启用' : '禁用' }}
              </UBadge>
            </div>
            <p class="text-sm text-gray-500 font-mono mt-1">{{ skill.operationId }}</p>
            <p v-if="skill.description" class="text-sm text-gray-400 mt-0.5 line-clamp-1">{{ skill.description }}</p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="text-xs text-gray-400 mr-2">优先级 {{ skill.priority }}</span>
            <UButton
              variant="ghost"
              size="sm"
              :icon="skill.enabled ? 'i-lucide-toggle-right' : 'i-lucide-toggle-left'"
              :aria-label="skill.enabled ? '禁用 Skill' : '启用 Skill'"
              @click="toggleSkill(skill.id)"
            />
            <UButton
              variant="ghost"
              color="error"
              size="sm"
              icon="i-lucide-trash-2"
              aria-label="删除 Skill"
              @click="deleteSkill(skill.id)"
            />
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
