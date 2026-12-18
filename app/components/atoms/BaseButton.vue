<script setup lang="ts">
// Atom: Buton. Görünümü "variant", boyutu "size" ile seçilir. loading iken içinde dönen çember görünür.
withDefaults(defineProps<{
  variant?: 'primary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  block?: boolean
  type?: 'button' | 'submit'
  disabled?: boolean
  loading?: boolean
}>(), { variant: 'primary', size: 'md', block: false, type: 'button', disabled: false, loading: false })
defineEmits<{ click: [event: MouseEvent] }>()
</script>

<template>
  <button
    class="btn"
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block, 'is-loading': loading }]"
    @click="$emit('click', $event)"
  >
    <span v-if="loading" class="btn__spin" aria-hidden="true"></span>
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
.btn--danger { background: #fff; color: var(--color-accent); border-color: var(--color-accent); }
.btn--danger:hover { background: var(--color-accent); color: #fff; }
.btn:disabled { opacity: .6; cursor: not-allowed; }
.btn__spin { width: 14px; height: 14px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: btn-spin .7s linear infinite; }
@keyframes btn-spin { to { transform: rotate(360deg); } }
</style>
