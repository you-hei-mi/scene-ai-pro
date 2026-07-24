<template>
  <div class="flex min-h-screen items-center justify-center bg-[var(--color-surface)]" role="main" aria-label="Scene AI 安装向导">
    <!-- 初始化骨架屏 -->
    <div v-if="initialLoading" class="glass-panel w-full max-w-2xl rounded-[var(--radius-xl)] p-8" role="status" aria-label="加载中">
      <div class="mb-8 flex items-center justify-center gap-2">
        <USkeleton v-for="i in 4" :key="i" class="h-8 w-20"  aria-hidden="true" />
      </div>
      <div class="space-y-4">
        <USkeleton class="h-8 w-48"  aria-hidden="true" />
        <USkeleton v-for="i in 5" :key="i" class="h-12 w-full"  aria-hidden="true" />
      </div>
    </div>
    <template v-else>
    <div class="glass-panel w-full max-w-2xl rounded-[var(--radius-xl)] p-8">
      <!-- Step indicator -->
      <div class="mb-8 flex items-center justify-center gap-2">
        <div
          v-for="(step, i) in steps"
          :key="i"
          class="flex items-center gap-2"
        >
          <div
            class="flex size-8 items-center justify-center rounded-full text-sm font-medium transition-colors"
            :class="currentStep >= i ? 'bg-[var(--color-primary-500)] text-white' : 'bg-[var(--color-border)]'"
          >
            {{ i + 1 }}
          </div>
          <span class="text-sm" role="tab" :class="currentStep < i ? 'opacity-40' : ''">{{ step }}</span>
          <span v-if="i < steps.length - 1" aria-hidden="true" class="mx-2 h-px w-8 bg-[var(--color-border)]" />
        </div>
      </div>

      <!-- Step 1: Environment check -->
      <div v-if="currentStep === 0" class="space-y-4">
        <h2 class="text-xl font-semibold">环境检测</h2>
        <div v-for="check in envChecks" :key="check.name" class="flex items-center justify-between rounded-lg border border-[var(--color-border)] p-3">
          <span>{{ check.name }}</span>
          <span :class="check.pass ? 'text-[var(--color-success)]' : 'text-red-500'">
            {{ check.pass ? '通过' : '未通过' }}
          </span>
        </div>
        <UButton color="primary" @click="currentStep = 1" :disabled="!envPassed || stepLoading" aria-label="进入下一步">下一步</UButton>
      </div>

      <!-- Step 2: Database config -->
      <div v-if="currentStep === 1" class="space-y-4">
        <h2 class="text-xl font-semibold">数据库配置</h2>
        <UFormGroup label="数据库连接字符串" name="dbUrl">
          <UInput v-model="dbConfig.url" placeholder="file:./dev.db" />
        </UFormGroup>
        <div class="flex gap-3">
          <UButton variant="outline" @click="currentStep = 0" aria-label="返回上一步">上一步</UButton>
          <UButton color="primary" @click="currentStep = 2">下一步</UButton>
        </div>
      </div>

      <!-- Step 3: Admin account -->
      <div v-if="currentStep === 2" class="space-y-4">
        <h2 class="text-xl font-semibold">创建管理员账户</h2>
        <UFormGroup label="邮箱" name="adminEmail">
          <UInput v-model="admin.email" type="email" placeholder="admin@scene-ai.local" />
        </UFormGroup>
        <UFormGroup label="密码" name="adminPassword">
          <UInput v-model="admin.password" type="password" />
        </UFormGroup>
        <div class="flex gap-3">
          <UButton variant="outline" @click="currentStep = 1" aria-label="返回上一步">上一步</UButton>
          <UButton color="primary" @click="finishInstall">完成安装</UButton>
        </div>
      </div>

      <!-- Step 4: Complete -->
      <div v-if="currentStep === 3" class="space-y-4 text-center">
        <h2 class="text-xl font-semibold text-[var(--color-success)]">安装完成</h2>
        <p class="opacity-70">系统已就绪，您可以开始使用了。</p>
        <UButton color="primary" to="/">进入仪表盘</UButton>
      </div>
    </div>
    </template>
  </div>
</template>

<script setup lang="ts">
const steps = ["环境检测", "数据库配置", "管理员账户", "完成"];
const currentStep = ref(0);
const stepLoading = ref(false);
const initialLoading = ref(true);

const envChecks = ref([
  { name: "Node.js 18+", pass: true },
  { name: "磁盘可用空间", pass: true },
  { name: "数据库写入权限", pass: true },
]);
const envPassed = computed(() => envChecks.value.every((c) => c.pass));

const dbConfig = reactive({ url: "file:./dev.db" });
const admin = reactive({ email: "admin@scene-ai.local", password: "" });

onMounted(() => {
  // 模拟安装向导初始化
  setTimeout(() => { initialLoading.value = false; }, 500);
});

async function finishInstall() {
  stepLoading.value = true;
  try {
    currentStep.value = 3;
  } finally {
    stepLoading.value = false;
  }
}
</script>
