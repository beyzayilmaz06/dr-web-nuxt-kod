<script setup lang="ts">
// Atom: Etiket (chip). Seçili filtreleri göstermek için; removable ise × ile kaldırılır.
withDefaults(defineProps<{ removable?: boolean; active?: boolean }>(), { removable: false, active: false })
defineEmits<{ remove: [] }>()
</script>

<template>
  <span class="tag" :class="{ 'tag--active': active }">
    <slot />
    <button v-if="removable" type="button" class="tag__x" aria-label="Kaldır" @click="$emit('remove')">×</button>
  </span>
</template>

<style scoped>
.tag {
  display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px;
  border: 1px solid #d6e0ea; border-radius: 14px; background: #f3f6fa;
  font-size: 12px; font-weight: 600; color: var(--color-primary); white-space: nowrap;
}
.tag--active { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
.tag__x { padding: 0; border: none; background: none; color: inherit; font-size: 16px; line-height: 1; cursor: pointer; }
</style>
