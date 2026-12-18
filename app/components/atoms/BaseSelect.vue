<script setup lang="ts">
// Atom: Açılır seçim kutusu (sıralama, il seçimi ...). v-model ile kullanılır.
withDefaults(defineProps<{
  options: { value: string; label: string }[]
  id?: string
  placeholder?: string
  invalid?: boolean
  variant?: 'form' | 'sort'
  ariaLabel?: string
}>(), { id: undefined, placeholder: '', invalid: false, variant: 'form', ariaLabel: undefined })
const model = defineModel<string>({ default: '' })
</script>

<template>
  <span class="select" :class="[`select--${variant}`, { 'is-invalid': invalid }]">
    <select :id="id" v-model="model" :aria-label="ariaLabel" :aria-invalid="invalid">
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>
    <svg viewBox="0 0 55 32" width="10" height="6" aria-hidden="true"><path fill="currentColor" d="M54.9 4.4 27.4 30.6 0 4.4z" /></svg>
  </span>
</template>

<style scoped>
.select { position: relative; display: inline-block; width: 100%; color: var(--color-text); }
.select select {
  appearance: none; -webkit-appearance: none; width: 100%; height: 44px; padding: 0 36px 0 14px;
  border: 1px solid var(--color-border); border-radius: var(--radius); background: #fff;
  font-family: inherit; font-size: 14px; color: inherit; cursor: pointer; outline: none;
}
.select select:focus { border-color: var(--color-primary); }
.select.is-invalid select { border-color: var(--color-accent); background: #fff7f7; }
.select svg { position: absolute; right: 16px; top: 50%; margin-top: -3px; pointer-events: none; }
/* Kategori sayfasındaki sıralama kutusu: 179x40, #e6edf4 zemin, 13px/600 lacivert */
.select--sort { width: 179px; color: var(--color-primary); }
.select--sort select { height: 40px; padding: 0 40px 0 30px; border: none; border-radius: 6px; background: #e6edf4; font-size: 13px; font-weight: 600; }
.select--sort svg { right: 18px; }
</style>
