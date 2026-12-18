<script setup lang="ts">
// SAYFA: Yakalayıcı rota (catch-all). Başka hiçbir sayfaya uymayan her adres buraya düşer
// ve Nuxt'ın hata sayfasını (app/error.vue) 404 koduyla gösterir. SSR'da gerçek 404 durum kodu döner.
throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'Sayfa bulunamadı', fatal: true })
</script>

<template>
  <div />
</template>
