<script setup lang="ts">
// Atom: Yuvarlak seçim düğmesi (kargo / ödeme yöntemi seçimi). Gruptan sadece biri seçilir.
defineProps<{ name: string; value: string; checked: boolean }>()
defineEmits<{ select: [value: string] }>()
</script>

<template>
  <label class="radio" :class="{ 'is-checked': checked }">
    <input type="radio" :name="name" :value="value" :checked="checked" @change="$emit('select', value)" />
    <span class="radio__dot" aria-hidden="true"></span>
    <span class="radio__text"><slot /></span>
  </label>
</template>

<style scoped>
.radio { display: flex; align-items: flex-start; gap: 10px; cursor: pointer; font-size: 14px; color: var(--color-text); }
.radio input { position: absolute; opacity: 0; pointer-events: none; }
.radio__dot { flex-shrink: 0; width: 18px; height: 18px; margin-top: 1px; border: 1px solid #85a3c7; border-radius: 50%; background: #fff; position: relative; }
.radio.is-checked .radio__dot { border-color: var(--color-primary); }
.radio.is-checked .radio__dot::after { content: ''; position: absolute; inset: 4px; border-radius: 50%; background: var(--color-primary); }
.radio input:focus-visible + .radio__dot { outline: 2px solid var(--color-primary); outline-offset: 2px; }
.radio__text { flex: 1; }
</style>
