<script setup lang="ts">
// Atom: "App Store'dan İndirin" / "Google Play'den İndirin" düğmesi.
// Telif kuralı gereği mağaza logoları kullanılmaz; düğme yazı ve CSS ile çizilir.
withDefaults(defineProps<{ store: 'apple' | 'google'; size?: 'sm' | 'md' }>(), { size: 'md' })
</script>

<template>
  <RouterLink to="/sayfa/mobil-uygulama" class="store" :class="`store--${size}`">
    <span class="store__mark" aria-hidden="true">{{ store === 'apple' ? '' : '▶' }}</span>
    <span class="store__text">
      <small>{{ store === 'apple' ? "App Store'dan" : "Google Play'den" }}</small>
      <b>İndirin</b>
    </span>
  </RouterLink>
</template>

<style scoped>
.store { display: inline-flex; align-items: center; gap: 8px; width: 152px; height: 45px; padding: 0 12px; border-radius: 8px; background: #000; color: #fff; }
.store--sm { width: 147px; height: 43px; }
.store__mark { width: 22px; font-size: 20px; text-align: center; }
.store__text { display: flex; flex-direction: column; line-height: 1.1; }
.store__text small { font-size: 10px; opacity: .85; }
.store__text b { font-size: 16px; font-weight: 600; }
.store:hover { background: #222; }
</style>
