<script setup>
// SAYFA: Arama sonuçları (/arama?q=...&kat=...).
// Gerçek sitede arama sonuçları kategori sayfasıyla aynı düzende olduğu için aynı sayfa bileşeni kullanılır;
// o sayfa adresin /arama olduğunu görüp API'ye arama isteği gönderir.
import CategoryPage from './kategori/[category]/[[sub]].vue'
</script>

<template>
  <CategoryPage />
</template>
