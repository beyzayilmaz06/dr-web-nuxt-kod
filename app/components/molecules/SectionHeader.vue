<script setup lang="ts">
// Molekül: Bölüm başlığı. Ölçü: 20px, kalınlık 700, satır 30px, #212529.
import type { RouteTarget } from '#types'

withDefaults(defineProps<{ title: string; linkText?: string; to?: RouteTarget }>(), { linkText: '', to: '' })
</script>

<template>
  <div class="section-header">
    <h2 class="section-header__title">{{ title }}</h2>
    <RouterLink v-if="linkText && to" :to="to" class="section-header__link">{{ linkText }}</RouterLink>
  </div>
</template>

<style scoped>
.section-header { display: flex; align-items: center; justify-content: space-between; margin: 13px 0 20px; }
.section-header__title { margin: 0; font-size: 20px; font-weight: 700; line-height: 30px; color: var(--color-text); }
.section-header__link { font-size: 14px; font-weight: 600; color: var(--color-primary); }
.section-header__link:hover { text-decoration: underline; }
</style>
