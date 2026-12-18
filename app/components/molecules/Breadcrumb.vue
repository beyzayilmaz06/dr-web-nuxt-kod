<script setup lang="ts">
// Molekül: Sayfa yolu. Gerçek sitedeki gibi: "Ana sayfa / Kitap / Roman"
// 14px, #212529, ayraç "/", son eleman kalın (700) ve link değil.
import type { RouteTarget } from '#types'

export interface Crumb {
  label: string
  to?: RouteTarget
}

withDefaults(defineProps<{ items: Crumb[]; lastBold?: boolean }>(), { lastBold: true })
</script>

<template>
  <nav class="crumb" aria-label="Sayfa yolu">
    <ol>
      <li v-for="(item, i) in items" :key="i" :class="{ 'is-current': lastBold && i === items.length - 1 }">
        <RouterLink v-if="item.to && (i < items.length - 1 || !lastBold)" :to="item.to">{{ item.label }}</RouterLink>
        <template v-else>{{ item.label }}</template>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.crumb { padding: 30px 0 34px; }
.crumb ol { display: flex; flex-wrap: wrap; margin: 0; padding: 0; list-style: none; font-size: 14px; line-height: 21px; color: var(--color-text); }
.crumb li + li::before { content: '/'; padding: 0 2px 0 3px; }
.crumb a:hover { text-decoration: underline; }
.crumb .is-current { font-weight: 700; }
</style>
