<script setup>
// Molekül: Kategori menüsündeki tek başlık.
// Ölçü: 11.5px, kalınlık 700, satır yüksekliği 14.32px, ortalı, 47px yükseklik.
// Uzun başlıklar gerçek sitedeki gibi iki satıra bölünür (label içinde "\n").
defineProps({
  label: { type: String, required: true },
  href: { type: String, default: '#' },
  active: { type: Boolean, default: false },
  highlight: { type: Boolean, default: false } // KAMPANYALAR gibi kırmızı yazılanlar
})
</script>

<template>
  <a
    :href="href"
    class="nav-item"
    :class="{ 'nav-item--active': active, 'nav-item--highlight': highlight }"
  >
    <span>{{ label }}</span>
  </a>
</template>

<style scoped>
.nav-item {
  display: flex; align-items: center; justify-content: center;
  height: 47px; padding: 0 4px;
  font-size: 11.5px; font-weight: 700; line-height: 14.32px;
  text-align: center; white-space: pre-line;
  color: var(--color-text);
  border-bottom: 2px solid transparent;
}
.nav-item--highlight { color: var(--color-red-menu); }
.nav-item:hover,
.nav-item--active { color: var(--color-primary); border-bottom-color: var(--color-primary); }
</style>
