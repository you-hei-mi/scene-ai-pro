<script setup lang="ts">
/**
 * ?????????
 * ?????????????????????
 */
definePageMeta({ title: "????" });

const api = useApi();
const toast = useToast();

/** ?????? */
interface SubAppTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  tags: string[];
  sceneId: string;
}

/** 6 ????? */
const templates: SubAppTemplate[] = [
  {
    id: "tpl-rag-viewer",
    name: "RAG ?????",
    description: "???????????????????????????????????",
    category: "??",
    icon: "i-lucide-search",
    tags: ["RAG", "????", "???"],
    sceneId: "rag-viewer",
  },
  {
    id: "tpl-chat-panel",
    name: "AI ????",
    description: "????????????????????????????????",
    category: "??",
    icon: "i-lucide-message-square",
    tags: ["??", "??", "???"],
    sceneId: "chat-panel",
  },
  {
    id: "tpl-doc-analyzer",
    name: "??????",
    description: "?????????????????? PDF/Word/Markdown ??????",
    category: "??",
    icon: "i-lucide-file-text",
    tags: ["????", "????", "??"],
    sceneId: "doc-analyzer",
  },
  {
    id: "tpl-data-dashboard",
    name: "???????",
    description: "?????????????????????????????????",
    category: "??",
    icon: "i-lucide-bar-chart-3",
    tags: ["???", "??", "????"],
    sceneId: "data-dashboard",
  },
  {
    id: "tpl-skill-builder",
    name: "Skill ????",
    description: "??????? AI Skill ?????????????????????",
    category: "??",
    icon: "i-lucide-workflow",
    tags: ["Skill", "???", "??"],
    sceneId: "skill-builder",
  },
  {
    id: "tpl-audit-viewer",
    name: "???????",
    description: "?????????????????????????????????",
    category: "??",
    icon: "i-lucide-shield-check",
    tags: ["??", "??", "??"],
    sceneId: "audit-viewer",
  },
];

/** ???? */
const categories = computed(() => {
  const cats = [...new Set(templates.map((t) => t.category))];
  return ["??", ...cats];
});

const searchQuery = ref("");
const activeCategory = ref("??");
const installing = ref<string | null>(null);
const installedIds = ref<Set<string>>(new Set());

/** ???????? */
const filteredTemplates = computed(() => {
  let list = [...templates];
  if (activeCategory.value !== "??") {
    list = list.filter((t) => t.category === activeCategory.value);
  }
  const q = searchQuery.value.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }
  return list;
});

/** ??????? POST /api/scenes ???? */
async function installTemplate(tpl: SubAppTemplate) {
  installing.value = tpl.id;
  try {
    await api.post("/api/scenes", {
      name: tpl.name,
      sceneId: tpl.sceneId,
      description: tpl.description,
    });
    installedIds.value = new Set([...installedIds.value, tpl.id]);
    toast.add({ title: "????", description: "???" + tpl.name + "?????????", color: "success" });
  } catch (e: any) {
    const msg = e?.data?.message ?? "??????????";
    toast.add({ title: "????", description: msg, color: "error" });
  } finally {
    installing.value = null;
  }
}

/** ????????????? */
onMounted(async () => {
  try {
    const scenes: Array<{ sceneId: string }> = await api.get("/api/scenes");
    const existingIds = new Set(scenes.map((s) => s.sceneId));
    const ids = new Set<string>();
    for (const tpl of templates) {
      if (existingIds.has(tpl.sceneId)) {
        ids.add(tpl.id);
      }
    }
    installedIds.value = ids;
  } catch {
    // ????
  }
});
</script>

<template>
  <div>
    <!-- ???? -->
    <div class="mb-6">
      <h2 class="text-lg font-semibold text-gray-900 dark:text-white">????</h2>
      <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">????????????????? AI ??</p>
    </div>

    <!-- ????? -->
    <div class="flex flex-col sm:flex-row gap-3 mb-6">
      <div class="flex-1 relative">
        <UInput
          v-model="searchQuery"
          icon="i-lucide-search"
          placeholder="????????????..."
          aria-label="????"
          size="sm"
        />
      </div>
      <div class="flex gap-1.5 flex-wrap">
        <UButton
          v-for="cat in categories"
          :key="cat"
          :variant="activeCategory === cat ? 'solid' : 'ghost'"
          :color="activeCategory === cat ? 'primary' : 'secondary'"
          size="sm"
          :aria-label="'?????' + cat"
          @click="activeCategory = cat"
        >
          {{ cat }}
        </UButton>
      </div>
    </div>

    <!-- ???? -->
    <template v-if="filteredTemplates.length > 0">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="tpl in filteredTemplates"
          :key="tpl.id"
          class="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-5 flex flex-col"
        >
          <!-- ???? -->
          <div class="flex items-start gap-3 mb-3">
            <div class="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-950 flex items-center justify-center shrink-0">
              <UIcon :name="tpl.icon" class="w-5 h-5 text-primary-600 dark:text-primary-400" aria-hidden="true" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <h3 class="font-medium text-gray-900 dark:text-white truncate">{{ tpl.name }}</h3>
                <UBadge :color="installedIds.has(tpl.id) ? 'success' : 'gray'" variant="soft" size="xs">
                  {{ installedIds.has(tpl.id) ? '???' : '???' }}
                </UBadge>
              </div>
              <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{{ tpl.category }}</p>
            </div>
          </div>

          <!-- ???? -->
          <p class="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-3 flex-1">{{ tpl.description }}</p>

          <!-- ?? -->
          <div class="flex flex-wrap gap-1.5 mb-4">
            <span
              v-for="tag in tpl.tags"
              :key="tag"
              class="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
            >
              {{ tag }}
            </span>
          </div>

          <!-- ???? -->
          <UButton
            :color="installedIds.has(tpl.id) ? 'secondary' : 'primary'"
            :variant="installedIds.has(tpl.id) ? 'ghost' : 'solid'"
            size="sm"
            :loading="installing === tpl.id"
            :disabled="installedIds.has(tpl.id)"
            :icon="installedIds.has(tpl.id) ? 'i-lucide-check' : 'i-lucide-download'"
            :aria-label="installedIds.has(tpl.id) ? '???' : '?????' + tpl.name"
            block
            @click="installTemplate(tpl)"
          >
            {{ installedIds.has(tpl.id) ? '???' : '????' }}
          </UButton>
        </div>
      </div>
    </template>

    <!-- ??? -->
    <template v-else>
      <div class="text-center py-16">
        <UIcon name="i-lucide-package-open" class="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-4" aria-hidden="true" />
        <p class="text-gray-500 dark:text-gray-400">?????????</p>
        <p class="text-sm text-gray-400 dark:text-gray-500 mt-1">??????????????</p>
      </div>
    </template>
  </div>
</template>
