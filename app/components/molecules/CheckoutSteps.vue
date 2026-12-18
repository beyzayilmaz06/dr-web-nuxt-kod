<script setup lang="ts">
// Molekül: Ödeme adım göstergesi: (1) Adres — (2) Kargo — (3) Ödeme. Geçilen adımlar tıklanarak geri dönülebilir.
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import type { CheckoutStep } from '#types'

const props = defineProps<{ steps: { id: CheckoutStep; label: string }[]; current: CheckoutStep }>()
defineEmits<{ go: [step: CheckoutStep] }>()
const indexOf = (id: CheckoutStep) => props.steps.findIndex((s) => s.id === id)
</script>

<template>
  <ol class="steps">
    <li
      v-for="(s, i) in steps" :key="s.id" class="steps__item"
      :class="{ 'is-done': i < indexOf(current), 'is-current': s.id === current }"
      :aria-current="s.id === current ? 'step' : undefined"
    >
      <button type="button" class="steps__btn" :disabled="i >= indexOf(current)" @click="$emit('go', s.id)">
        <span class="steps__num"><BaseIcon v-if="i < indexOf(current)" name="check" :size="14" /><template v-else>{{ i + 1 }}</template></span>
        <span class="steps__label">{{ s.label }}</span>
      </button>
    </li>
  </ol>
</template>

<style scoped>
.steps { display: flex; margin: 0; padding: 0; list-style: none; }
.steps__item { flex: 1; position: relative; display: flex; justify-content: center; }
.steps__item + .steps__item::before { content: ''; position: absolute; top: 15px; right: 50%; width: 100%; height: 2px; background: #d6e0ea; z-index: 0; }
.steps__item.is-done + .steps__item::before, .steps__item.is-current::before { background: var(--color-primary); }
.steps__btn { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 0; border: none; background: none; font-family: inherit; cursor: pointer; }
.steps__btn:disabled { cursor: default; }
.steps__num { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #fff; border: 2px solid #d6e0ea; color: #8a99a8; font-size: 14px; font-weight: 700; }
.steps__item.is-current .steps__num { border-color: var(--color-primary); color: var(--color-primary); }
.steps__item.is-done .steps__num { border-color: var(--color-primary); background: var(--color-primary); color: #fff; }
.steps__label { font-size: 13px; font-weight: 600; color: #8a99a8; }
.steps__item.is-current .steps__label, .steps__item.is-done .steps__label { color: var(--color-primary); }
</style>
