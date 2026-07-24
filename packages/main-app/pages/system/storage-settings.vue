<template>
  <div class="glass-panel rounded-[var(--radius-lg)] p-6">
    <h3 class="text-lg font-medium mb-6">存储配置</h3>
    <div v-if="!loaded" class="max-w-lg space-y-4" role="status" aria-label="加载配置中">
      <USkeleton class="h-12 w-full" aria-hidden="true" />
      <USkeleton class="h-12 w-full" aria-hidden="true" />
      <USkeleton class="h-10 w-24" aria-hidden="true" />
    </div>
    <div v-else class="max-w-lg space-y-4" role="form" aria-label="存储配置表单">
      <UFormGroup label="子应用存储根路径" name="storagePath">
        <UInput v-model="form.storagePath" placeholder="./packages/main-app/public/scenes" aria-label="子应用存储根路径" />
        <template #help>用于存储子应用静态资源的物理目录绝对路径</template>
      </UFormGroup>
      <UFormGroup label="资源访问 URL 前缀" name="urlPrefix">
        <UInput v-model="form.urlPrefix" placeholder="/scenes" aria-label="资源访问 URL 前缀" />
        <template #help>子应用静态资源的 HTTP 访问路径前缀，需以 / 开头</template>
      </UFormGroup>
      <UButton color="primary" @click="saveConfig" :loading="saving" aria-label="保存存储配置">保存配置</UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
const api = useApi();

const form = reactive({ storagePath: "", urlPrefix: "" });
const saving = ref(false);
const loaded = ref(false);

onMounted(async () => {
  try {
    const config = await api.get<Record<string, string>>("/api/config/scenes");
    form.storagePath = config["scenes.storage.path"] ?? "";
    form.urlPrefix = config["scenes.storage.urlPrefix"] ?? "";
  } finally {
    loaded.value = true;
  }
});

async function saveConfig() {
  saving.value = true;
  try {
    await api.put("/api/config/scenes", {
      "scenes.storage.path": form.storagePath,
      "scenes.storage.urlPrefix": form.urlPrefix,
    });
  } finally {
    saving.value = false;
  }
}
</script>
