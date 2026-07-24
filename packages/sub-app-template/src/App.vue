<template>
  <div class="sub-app-root p-4">
    <h2 class="text-lg font-semibold mb-2">Sub App Template</h2>
    <p class="text-sm opacity-70">
      Replace this component with your scene content.
    </p>
    <slot />
  </div>
</template>

<script setup lang="ts">
// Sub-app entry component.
// vue and @nuxt/ui are external, inherited from the main app at runtime.
</script>

<style scoped>
.sub-app-root {
  color: var(--color-text);
}
</style>
