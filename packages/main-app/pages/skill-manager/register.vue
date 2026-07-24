<template>
  <div class="glass-panel rounded-[var(--radius-lg)] p-6 max-w-2xl">
    <h3 class="text-lg font-medium mb-6">注册新 Skill</h3>
    <div v-if="!ready" class="space-y-4" role="status" aria-label="加载中">
      <USkeleton class="h-12 w-full" aria-hidden="true" />
      <USkeleton class="h-12 w-full" aria-hidden="true" />
      <USkeleton class="h-24 w-full" aria-hidden="true" />
      <USkeleton class="h-10 w-24" aria-hidden="true" />
    </div>
    <div v-else class="space-y-4" role="form" aria-label="注册 Skill 表单">
      <UFormGroup label="Skill 名称" required><UInput v-model="form.name" aria-label="Skill 名称" /></UFormGroup>
      <UFormGroup label="操作 ID (operationId)" required><UInput v-model="form.operationId" aria-label="操作 ID" /></UFormGroup>
      <UFormGroup label="描述"><UTextarea v-model="form.description" aria-label="Skill 描述" /></UFormGroup>
      <UFormGroup label="优先级"><UInput v-model.number="form.priority" type="number" aria-label="优先级" /></UFormGroup>
      <UFormGroup label="JSON Schema">
        <UTextarea v-model="schemaText" :rows="6" placeholder='{"type": "object", "properties": {...}}' aria-label="JSON Schema 编辑器" />
      </UFormGroup>
      <UButton color="primary" @click="registerSkill" :loading="saving" aria-label="注册 Skill">注册</UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
const api = useApi();

const form = reactive({ name: "", operationId: "", description: "", priority: 0 });
const schemaText = ref("{}");
const saving = ref(false);
const ready = ref(true);

async function registerSkill() {
  saving.value = true;
  try {
    let schema: Record<string, unknown>;
    try { schema = JSON.parse(schemaText.value); } catch { schema = {}; }
    await api.post("/api/skills/register", { ...form, schema });
    navigateTo("/skill-manager");
  } finally {
    saving.value = false;
  }
}
</script>
