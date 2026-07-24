<script setup lang="ts">
/**
 * 场景管理列表页面
 * 查看、注册、删除子应用场景
 */
definePageMeta({ title: "场景管理" });

const api = useApi();
const scenes = ref<Array<{ id: string; name: string; sceneId: string; status: string; description?: string; entryFile?: string; entryUrl?: string; createdAt: string }>>([]);
const loading = ref(true);
const showCreate = ref(false);
const formName = ref("");
const formSceneId = ref("");

async function loadScenes() {
  loading.value = true;
  try {
    scenes.value = await api.get("/api/scenes");
  } catch {
    scenes.value = [];
  } finally {
    loading.value = false;
  }
}

async function createScene() {
  if (!formName.value || !formSceneId.value) return;
  await api.post("/api/scenes", { name: formName.value, sceneId: formSceneId.value });
  formName.value = "";
  formSceneId.value = "";
  showCreate.value = false;
  await loadScenes();
}

async function deleteScene(id: string) {
  await api.delete(`/api/scenes/${id}`);
  await loadScenes();
}

onMounted(loadScenes);
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-lg font-semibold text-gray-900 dark:text-white">场景列表</h2>
      <UButton icon="i-lucide-plus" size="sm" aria-label="注册新场景" @click="showCreate = true">
        注册场景
      </UButton>
    </div>

    <!-- 创建弹窗 -->
    <UModal v-model:open="showCreate" title="注册新场景">
      <template #body>
        <div class="space-y-4">
          <UFormGroup label="场景名称" required>
            <UInput v-model="formName" placeholder="知识库检索" aria-label="场景名称" />
          </UFormGroup>
          <UFormGroup label="场景 ID" required>
            <UInput v-model="formSceneId" placeholder="rag-viewer" aria-label="场景 ID" />
          </UFormGroup>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-3">
          <UButton variant="ghost" @click="showCreate = false">取消</UButton>
          <UButton @click="createScene">创建</UButton>
        </div>
      </template>
    </UModal>

    <!-- 加载骨架屏 -->
    <template v-if="loading">
      <div class="space-y-3" role="status" aria-label="加载中">
        <USkeleton v-for="i in 5" :key="'skel-' + i" class="h-16" aria-hidden="true" />
      </div>
    </template>

    <!-- 空状态 -->
    <template v-else-if="scenes.length === 0">
      <p class="text-gray-500 dark:text-gray-400 text-center py-12">暂无已注册的场景</p>
    </template>

    <!-- 场景列表 -->
    <template v-else>
      <div class="space-y-2">
        <div
          v-for="scene in scenes"
          :key="scene.id"
          class="flex items-center justify-between bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-4"
        >
          <div class="flex-1 min-w-0 mr-4">
            <div class="flex items-center gap-2">
              <span class="font-medium text-gray-900 dark:text-white truncate">{{ scene.name }}</span>
              <UBadge :color="scene.status === 'ACTIVE' ? 'success' : 'warning'" variant="soft" size="sm">
                {{ scene.status === 'ACTIVE' ? '活跃' : scene.status }}
              </UBadge>
            </div>
            <p class="text-sm text-gray-500 font-mono mt-1">{{ scene.sceneId }}</p>
            <p v-if="scene.entryUrl" class="text-xs text-gray-400 mt-0.5 truncate">{{ scene.entryUrl }}</p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <UButton
              v-if="scene.entryUrl"
              variant="ghost"
              size="sm"
              icon="i-lucide-external-link"
              aria-label="打开场景"
              @click="navigateTo(scene.entryUrl)"
            />
            <UButton
              variant="ghost"
              color="error"
              size="sm"
              icon="i-lucide-trash-2"
              aria-label="删除场景"
              @click="deleteScene(scene.id)"
            />
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
