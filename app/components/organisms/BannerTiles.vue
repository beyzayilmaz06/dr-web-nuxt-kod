<script setup lang="ts">
// Organizma: 3 sütunlu kampanya kutuları (gerçek sitede 389x191 görsel, 2 sıra, 17px boşluk).
// Görseller yerine renkli zemin + başlık.
import type { RouteTarget } from '#types'
import { colorFor } from '~/utils/color'

defineProps<{ items: [string, string, RouteTarget][] }>()
</script>

<template>
  <section class="tiles">
    <RouterLink v-for="[label, , to] in items" :key="label" :to="to" class="tile" :style="{ '--c': colorFor(label) }">
      <span class="tile__title">{{ label }}</span>
      <span class="tile__cta">Keşfet ›</span>
    </RouterLink>
  </section>
</template>

<style scoped>
.tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px 17px; margin: 0 0 20px; }
.tile {
  display: flex; flex-direction: column; justify-content: flex-end; gap: 6px; aspect-ratio: 389 / 191; padding: 22px; overflow: hidden; border-radius: 8px;
  background: linear-gradient(135deg, var(--c), color-mix(in srgb, var(--c) 60%, #000)); color: #fff; transition: transform .3s;
}
.tile:hover { transform: translateY(-2px); }
.tile__title { font-size: 22px; font-weight: 800; line-height: 1.2; }
.tile__cta { font-size: 13px; font-weight: 600; opacity: .9; }
@media (max-width: 768px) { .tiles { grid-template-columns: 1fr 1fr; gap: 10px; } }
</style>
