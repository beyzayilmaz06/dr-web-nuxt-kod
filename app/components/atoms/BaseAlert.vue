<script setup lang="ts">
// Atom: Uyarı kutusu (form hatası, bilgi, başarı mesajı).
withDefaults(defineProps<{ type?: 'error' | 'info' | 'success' }>(), { type: 'info' })
</script>

<template>
  <div class="alert" :class="`alert--${type}`" :role="type === 'error' ? 'alert' : 'status'"><slot /></div>
</template>

<style scoped>
.alert { padding: 12px 14px; border-radius: 8px; font-size: 13px; line-height: 1.5; }
.alert--error { background: #fdecee; color: #b00916; border: 1px solid #f5c2c7; }
.alert--info { background: #eef4fb; color: var(--color-primary); border: 1px solid #cfe0f3; }
.alert--success { background: #e9f7ee; color: #0b6b2a; border: 1px solid #bfe5cc; }
</style>
