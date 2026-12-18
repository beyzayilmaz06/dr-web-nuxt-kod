<script setup lang="ts">
// Atom: Yıldız puanı (0-5). interactive verilirse tıklanarak puan seçilir (yorum formu).
import { ref, computed } from 'vue'

const props = withDefaults(defineProps<{ value: number; count?: number | null; size?: number; interactive?: boolean }>(), {
  count: null, size: 14, interactive: false
})
const emit = defineEmits<{ change: [value: number] }>()

const hover = ref(0)
const shown = computed(() => hover.value || props.value)
const label = computed(() => `5 üzerinden ${props.value} puan`)
const pick = (n: number) => emit('change', n)
</script>

<template>
  <!-- Seçilebilir hal (yorum formu): her yıldız klavyeyle de seçilebilen bir buton -->
  <span v-if="interactive" class="rating rating--interactive" role="radiogroup" aria-label="Puan seçin">
    <button
      v-for="n in 5" :key="n" type="button" role="radio" :aria-checked="n === value" :aria-label="`${n} yıldız`"
      @mouseenter="hover = n" @mouseleave="hover = 0" @focus="hover = n" @blur="hover = 0" @click="pick(n)"
    >
      <svg :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true" :class="{ 'is-on': n <= Math.round(shown) }">
        <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" />
      </svg>
    </button>
  </span>
  <!-- Gösterim hali -->
  <span v-else class="rating" :aria-label="label" role="img">
    <svg v-for="n in 5" :key="n" :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true" :class="{ 'is-on': n <= Math.round(shown) }">
      <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" />
    </svg>
    <small v-if="count !== null" class="rating__count">({{ count }})</small>
  </span>
</template>

<style scoped>
.rating { display: inline-flex; align-items: center; gap: 1px; }
.rating svg { fill: #d7dde3; }
.rating svg.is-on { fill: #f6a623; }
.rating--interactive button { display: flex; padding: 1px; border: none; background: none; cursor: pointer; }
.rating__count { margin-left: 4px; font-size: 12px; color: var(--color-muted); }
</style>
