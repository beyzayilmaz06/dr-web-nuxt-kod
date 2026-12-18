<script setup lang="ts">
// Molekül: Sayfa numaraları (‹ 1 2 3 … 9 ›). Tıklanan sayfa "change" olayıyla yukarı gider;
// sayfa (page) adresi ?sayfa=N olarak günceller, veri o sayfa için API'den çekilir.
import { computed } from 'vue'

const props = defineProps<{ page: number; totalPages: number }>()
defineEmits<{ change: [page: number] }>()

// Gösterilecek numaralar: ilk, son, seçilinin iki yanı; aradaki boşluklar 0 ile ("…")
const pages = computed<number[]>(() => {
  const { page, totalPages } = props
  const set = new Set([1, totalPages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= totalPages))
  const sorted = [...set].sort((a, b) => a - b)
  const out: number[] = []
  sorted.forEach((n, i) => {
    const prev = sorted[i - 1]
    if (prev !== undefined && n - prev > 1) out.push(0)
    out.push(n)
  })
  return out
})
</script>

<template>
  <nav v-if="totalPages > 1" class="pager" aria-label="Sayfalar">
    <button type="button" class="pager__btn" :disabled="page <= 1" aria-label="Önceki sayfa" @click="$emit('change', page - 1)">‹</button>
    <template v-for="(n, i) in pages" :key="i">
      <span v-if="n === 0" class="pager__gap">…</span>
      <button v-else type="button" class="pager__btn" :class="{ 'is-current': n === page }" :aria-current="n === page ? 'page' : undefined" @click="$emit('change', n)">{{ n }}</button>
    </template>
    <button type="button" class="pager__btn" :disabled="page >= totalPages" aria-label="Sonraki sayfa" @click="$emit('change', page + 1)">›</button>
  </nav>
</template>

<style scoped>
.pager { display: flex; justify-content: center; align-items: center; gap: 6px; margin: 30px 0 0; }
.pager__btn {
  min-width: 38px; height: 38px; padding: 0 8px; border: 1px solid #d6e0ea; border-radius: 6px; background: #fff;
  color: var(--color-primary); font-family: inherit; font-size: 14px; font-weight: 600; cursor: pointer;
}
.pager__btn:hover:not(:disabled) { border-color: var(--color-primary); }
.pager__btn.is-current { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
.pager__btn:disabled { opacity: .4; cursor: default; }
.pager__gap { color: var(--color-muted); }
</style>
