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
    <div class="mfilter">
      <div class="mfilter__body"><slot /></div>
      <div class="mfilter__foot">
        <BaseButton variant="outline" @click="$emit('clear')">Temizle</BaseButton>
        <BaseButton @click="$emit('close')">{{ resultCount }} Ürünü Göster</BaseButton>
      </div>
    </div>
  </DrawerShell>
</template>

<style scoped>
.mfilter { display: flex; flex-direction: column; min-height: 100%; }
.mfilter__body { flex: 1; padding: 0 16px; }
.mfilter__body :deep(.filters) { width: 100%; margin: 0; }
.mfilter__foot { position: sticky; bottom: 0; display: grid; grid-template-columns: 1fr 2fr; gap: 10px; padding: 12px 16px; border-top: 1px solid #e6eaef; background: #fff; }
</style>
