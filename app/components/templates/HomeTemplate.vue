<script setup>
// Template: Ana sayfanın orta kısmının iskeleti. Header/menü/footer artık App.vue'da
// (her sayfada ortak). Burada sadece üst bölüm (hero) ve altındaki bölümler var.
</script>

<template>
  <div class="container home">
    <slot name="hero" />
    <slot />
  </div>
</template>
