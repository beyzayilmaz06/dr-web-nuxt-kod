<script setup lang="ts">
// Organizma: Mobil filtre paneli. Küçük ekranda sol filtre paneli gizlenir;
// "Filtrele" butonu bu çekmeceyi açar. İçine sayfa FilterSidebar'ı koyar (slot).
import DrawerShell from '~/components/molecules/DrawerShell.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'

defineProps<{ open: boolean; resultCount: number }>()
defineEmits<{ close: []; clear: [] }>()
</script>

<template>
  <DrawerShell :open="open" title="Filtrele" side="left" :width="340" @close="$emit('close')">
    <div class="mfilter"><slot /></div>
    <template #footer>
      <div class="mfilter__foot">
        <BaseButton variant="outline" @click="$emit('clear')">Temizle</BaseButton>
        <BaseButton @click="$emit('close')">{{ resultCount }} Ürünü Göster</BaseButton>
      </div>
    </template>
  </DrawerShell>
</template>

<style scoped>
.mfilter :deep(.filters) { width: 100%; margin: 0; }
.mfilter__foot { display: grid; grid-template-columns: 1fr 2fr; gap: 10px; }
</style>
