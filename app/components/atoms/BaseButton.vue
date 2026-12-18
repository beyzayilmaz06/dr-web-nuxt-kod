<script setup>
// Atom: Buton. Görünümü "variant", boyutu "size" ile seçilir.
defineProps({
  variant: { type: String, default: 'primary' }, // primary | outline | ghost
  size: { type: String, default: 'md' },         // sm | md | lg
  block: { type: Boolean, default: false }       // true ise tam genişlik
})
defineEmits(['click'])
</script>

<template>
  <button
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block }]"
    @click="$emit('click', $event)"
  >
    <slot />
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  border: 1px solid transparent;
  border-radius: var(--radius);
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.2s, color 0.2s;
}
.btn--sm { padding: 6px 12px; font-size: var(--font-size-sm); }
.btn--md { padding: 10px 18px; font-size: var(--font-size-md); }
.btn--lg { padding: 14px 24px; font-size: var(--font-size-lg); }
.btn--block { width: 100%; }

.btn--primary { background: var(--color-primary); color: #fff; }
.btn--primary:hover { filter: brightness(0.9); }
.btn--outline { background: #fff; color: var(--color-primary); border-color: var(--color-primary); }
.btn--outline:hover { background: var(--color-primary); color: #fff; }
.btn--ghost { background: transparent; color: var(--color-text); }
.btn--ghost:hover { color: var(--color-primary); }
</style>
