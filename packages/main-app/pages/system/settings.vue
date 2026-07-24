<template>
  <div class="glass-panel rounded-[var(--radius-lg)] p-6">
    <h3 class="text-lg font-medium mb-6">通用设置</h3>
    <div v-if="!configLoaded" class="max-w-lg space-y-4" role="status" aria-label="加载设置中">
      <USkeleton class="h-12 w-full" aria-hidden="true" />
      <USkeleton class="h-12 w-full" aria-hidden="true" />
      <USkeleton class="h-12 w-full" aria-hidden="true" />
      <USkeleton class="h-10 w-24" aria-hidden="true" />
    </div>
    <div v-else class="max-w-lg space-y-4" role="form" aria-label="通用设置表单">
      <UFormGroup label="系统名称" name="systemName">
        <UInput v-model="form.systemName" placeholder="Scene AI" aria-label="系统名称" />
      </UFormGroup>
      <UFormGroup label="系统 Logo URL" name="logoUrl">
        <UInput v-model="form.logoUrl" placeholder="https://..." aria-label="系统 Logo URL" />
      </UFormGroup>
      <UFormGroup label="默认语言" name="language">
        <USelect v-model="form.language" :options="['zh-CN', 'en-US']" aria-label="默认语言" />
      </UFormGroup>
      <UFormGroup label="会话超时（分钟）" name="sessionTimeout">
        <UInput v-model.number="form.sessionTimeout" type="number" aria-label="会话超时" />
      </UFormGroup>
      <UFormGroup label="登录失败限制（次数）" name="maxLoginAttempts">
        <UInput v-model.number="form.maxLoginAttempts" type="number" aria-label="登录失败限制" />
      </UFormGroup>
      <UButton color="primary" :loading="saving" @click="saveSettings" aria-label="保存设置">保存设置</UButton>
      <span v-if="saved" class="text-sm text-green-600 ml-2">已保存</span>
    </div>
  </div>
</template>

<script setup lang="ts">
const api = useApi();
const configLoaded = ref(false);

const form = reactive({
  systemName: "Scene AI",
  logoUrl: "",
  language: "zh-CN",
  sessionTimeout: 120,
  maxLoginAttempts: 5,
});

const saving = ref(false);
const saved = ref(false);

onMounted(async () => {
  try {
    const config = await api.get<Record<string, string>>("/api/config/general");
    if (config) {
      form.systemName = config.systemName ?? "Scene AI";
      form.logoUrl = config.logoUrl ?? "";
      form.language = config.language ?? "zh-CN";
      form.sessionTimeout = Number(config.sessionTimeout) || 120;
      form.maxLoginAttempts = Number(config.maxLoginAttempts) || 5;
    }
  } finally {
    configLoaded.value = true;
  }
});

async function saveSettings() {
  saving.value = true;
  try {
    await api.put("/api/config/general", form);
    saved.value = true;
    setTimeout(() => { saved.value = false; }, 2000);
  } finally {
    saving.value = false;
  }
}
</script>
