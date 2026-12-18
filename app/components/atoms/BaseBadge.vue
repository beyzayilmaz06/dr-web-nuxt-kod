<script setup>
// Atom: Rozet. Ürün kartında "%20 İndirim", "Yeni" gibi etiketler için.
defineProps({
  variant: { type: String, default: 'primary' } // primary | dark | success
})
</script>

<template>
  <span class="badge" :class="`badge--${variant}`"><slot /></span>
</template>

<style scoped>
.badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: var(--font-size-xs);
  font-weight: 700;
  color: #fff;
  line-height: 1.6;
}
.badge--primary { background: var(--color-accent); }
.badge--dark { background: var(--color-dark); }
.badge--success { background: var(--color-success); }
</style>
