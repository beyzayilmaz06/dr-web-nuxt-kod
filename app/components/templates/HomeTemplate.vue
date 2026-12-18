<script setup lang="ts">
// Template: Ana sayfanın iskeleti. Header/menü/footer layouts/default.vue'da (her sayfada ortak).
// Burada sadece üst bölüm (hero) ve altındaki bölümler için yuvalar (slot) var;
// içerik pages/index.vue'dan gelir. Template veri bilmez, sadece yerleşimi belirler.
</script>

<template>
  <div class="container home">
    <slot name="hero" />
    <slot />
  </div>
</template>
