<template>
  <UButton
    variant="ghost"
    @click="toggleTheme"
    :aria-label="`切换到${isDark ? '亮色' : '暗色'}主题`"
    aria-live="polite"
  >
    <UIcon :name="isDark ? 'i-lucide-sun' : 'i-lucide-moon'" class="size-5" />
  </UButton>
</template>

<script setup lang="ts">
const colorMode = useColorMode();
const isDark = computed(() => colorMode.value === "dark");

function toggleTheme() {
  colorMode.preference = isDark.value ? "light" : "dark";
}
</script>

<style scoped>
button {
  transition: transform 0.3s cubic-bezier(0.25, 0.1, 0.25, 1);
}

@media (prefers-reduced-motion: reduce) {
  button {
    transition: none;
  }
}
</style>
