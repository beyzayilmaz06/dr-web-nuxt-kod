<script setup lang="ts">
// Molekül: Form alanı = etiket + (slot'a konan) giriş kutusu + hata/ipucu yazısı.
// Hata mesajı useFormValidation composable'ından gelir, sayfa "error" prop'u ile verir.
withDefaults(defineProps<{ label: string; id: string; error?: string; hint?: string; required?: boolean }>(), {
  error: '', hint: '', required: false
})
</script>

<template>
  <div class="field" :class="{ 'has-error': !!error }">
    <label class="field__label" :for="id">{{ label }}<span v-if="required" class="field__req" aria-hidden="true">*</span></label>
    <slot />
    <p v-if="error" :id="`${id}-error`" class="field__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="field__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
.field__label { font-size: 13px; font-weight: 600; color: var(--color-text); }
.field__req { margin-left: 2px; color: var(--color-accent); }
.field__error { margin: 0; font-size: 12px; color: #c30613; }
.field__hint { margin: 0; font-size: 12px; color: var(--color-muted); }
</style>
