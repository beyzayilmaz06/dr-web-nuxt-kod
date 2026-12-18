<script setup lang="ts">
// Atom: Yükleniyor çemberi.
withDefaults(defineProps<{ size?: number; label?: string }>(), { size: 32, label: 'Yükleniyor' })
</script>

<template>
  <span class="spinner" role="status" :aria-label="label" :style="{ width: size + 'px', height: size + 'px' }"></span>
</template>

<style scoped>
.spinner {
  display: inline-block; border: 3px solid #e6edf4; border-top-color: var(--color-primary);
  border-radius: 50%; animation: spin .8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
