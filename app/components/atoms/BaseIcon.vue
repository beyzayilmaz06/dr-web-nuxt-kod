<script setup lang="ts">
// Atom: İkon. Tüm ikonlar SVG yolu (path) olarak burada tutulur,
// böylece dışarıdan ikon kütüphanesi kurmamıza gerek kalmaz.
// Adı "-o" ile bitenler ince çizgili (outline) ikonlardır.
import { computed } from 'vue'

const props = withDefaults(defineProps<{ name: string; size?: number | string }>(), { size: 20 })

const icons: Record<string, string> = {
  search: 'M11 4a7 7 0 1 0 4.2 12.6l4.6 4.6 1.4-1.4-4.6-4.6A7 7 0 0 0 11 4zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z',
  user: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4 0-8 2-8 5v2h16v-2c0-3-4-5-8-5z',
  heart: 'M12 21s-7.5-4.6-9.5-9.3C1.2 8.4 3.3 5 6.7 5c2 0 3.6 1.1 4.3 2.6h2C13.7 6.1 15.3 5 17.3 5c3.4 0 5.5 3.4 4.2 6.7C19.5 16.4 12 21 12 21z',
  cart: 'M3 4h2l2.4 10.2A2 2 0 0 0 9.3 16H18a2 2 0 0 0 2-1.6L21.5 8H6.2L5.6 5.5A2 2 0 0 0 3.7 4H3zm6 14a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm8 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z',
  menu: 'M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z',
  'chevron-left': 'M15.4 5.4 14 4l-8 8 8 8 1.4-1.4L8.8 12z',
  'chevron-right': 'M8.6 5.4 10 4l8 8-8 8-1.4-1.4 6.6-6.6z',
  'chevron-down': 'M5.4 8.6 4 10l8 8 8-8-1.4-1.4L12 15.2z',
  store: 'M4 4h16l1 5a3 3 0 0 1-2 2.8V20H5v-8.2A3 3 0 0 1 3 9zm3 9v5h4v-5z',
  star: 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z',
  plus: 'M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z',
  phone: 'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z',
  cup: 'M4 5h13v3h1a3 3 0 0 1 0 6h-1.3A6 6 0 0 1 11 18H10a6 6 0 0 1-6-6zm13 5v2h1a1 1 0 0 0 0-2zM3 20h15v2H3z',
  apple: 'M16.4 12.6c0-2.3 1.9-3.4 2-3.5a4.3 4.3 0 0 0-3.4-1.8c-1.4-.2-2.8.9-3.5.9s-1.8-.8-3-.8A4.5 4.5 0 0 0 4.7 9.7c-1.6 2.8-.4 6.9 1.2 9.1.8 1.1 1.7 2.3 2.9 2.3s1.6-.8 3-.8 1.8.8 3 .7 2-1.1 2.8-2.2a9.5 9.5 0 0 0 1.3-2.6 3.9 3.9 0 0 1-2.5-3.6zM14.2 5.8A4 4 0 0 0 15.1 3a4.1 4.1 0 0 0-2.7 1.4 3.8 3.8 0 0 0-1 2.7 3.4 3.4 0 0 0 2.8-1.3z',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4zm2 1.5v7.2l6 2.7V11zm8 9.9 6-2.7V8.5l-6 2.6zM12 9.2l6.1-2.7L12 4 5.9 6.5z',
  chat: 'M12 2a10 10 0 0 0-8.7 14.9L2 22l5.2-1.3A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.2 14.8l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 0 1 12 4z',
  play: 'M4 3.5v17a1 1 0 0 0 1.5.86L20 12.86a1 1 0 0 0 0-1.72L5.5 2.64A1 1 0 0 0 4 3.5z',
  // İnce çizgili (outline) header ikonları: dolgu yok, çizgi ile çizilir
  'user-o': 'M12 11.2a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4zM8.6 13.6c-.9 0-2 .3-3 1a5.6 5.6 0 0 0-2.3 4.6v1.4c0 .8.6 1.4 1.4 1.4h14.6c.8 0 1.4-.6 1.4-1.4v-1.4a5.6 5.6 0 0 0-2.3-4.6c-1-.7-2.1-1-3-1-.9 0-1.6.6-3.4.6s-2.5-.6-3.4-.6z',
  'heart-o': 'M12 20.6S3 14.7 2.3 9.2C1.9 6 4 3.4 7 3.3c2.2 0 3.9 1.3 5 3 1.1-1.7 2.8-3 5-3 3 .1 5.1 2.7 4.7 5.9C21 14.7 12 20.6 12 20.6z',
  'cart-o': 'M1.6 2.4h1.3c.9 0 1.7.7 1.8 1.6l1.6 11.2c.1.9.9 1.6 1.8 1.6h11.6M5 5.6h15.9c1 0 1.7.9 1.5 1.8l-.9 4.6a2.6 2.6 0 0 1-2.6 2.1H6.1M8.8 21.4a1.4 1.4 0 1 0 0-.01M18.2 21.4a1.4 1.4 0 1 0 0-.01',
  close: 'M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z',
  // Hesap, sepet ve ödeme sayfalarında kullanılan ek ikonlar
  minus: 'M4 11h16v2H4z',
  check: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
  trash: 'M9 3h6l1 2h4v2H4V5h4zm-3 6h12l-1 12H7zm4 2v8h1.5v-8zm2.5 0v8H14v-8z',
  edit: 'M3 17.2V21h3.8l11-11-3.8-3.8zm17.7-10.1a1 1 0 0 0 0-1.4l-2.4-2.4a1 1 0 0 0-1.4 0l-1.9 1.9 3.8 3.8z',
  'map-pin': 'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z',
  truck: 'M2 5h12v3h4l4 4v5h-2a3 3 0 0 1-6 0H9a3 3 0 0 1-6 0H2zm3 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0zm12 0a1 1 0 1 0 2 0 1 1 0 0 0-2 0zm-1-7v2h4l-2-2z',
  card: 'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 3v2h16V8zm0 5v4h16v-4zm2 1h5v2H6z',
  lock: 'M12 2a5 5 0 0 0-5 5v3H5v12h14V10h-2V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3zm3 4a2 2 0 0 1 1 3.7V19h-2v-1.3A2 2 0 0 1 12 14z',
  eye: 'M12 5C6.5 5 2.7 9 1.5 12c1.2 3 5 7 10.5 7s9.3-4 10.5-7C21.3 9 17.5 5 12 5zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm0-2a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  filter: 'M3 5h18l-7 8v6l-4 2v-8z',
  logout: 'M10 3H4v18h6v-2H6V5h4zm6.6 4.4L15.2 8.8l2.2 2.2H9v2h8.4l-2.2 2.2 1.4 1.4L21.2 12z',
  info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z',
  alert: 'M12 2 1 21h22zm1 15h-2v-2h2zm0-4h-2V9h2z'
}

const path = computed(() => icons[props.name] ?? '')
const outline = computed(() => props.name.endsWith('-o'))
</script>

<template>
  <svg
    class="icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    :fill="outline ? 'none' : 'currentColor'"
    :stroke="outline ? 'currentColor' : 'none'"
    :stroke-width="outline ? 1.5 : 0"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="path" />
  </svg>
</template>

<style scoped>
.icon { display: inline-block; flex-shrink: 0; }
</style>
