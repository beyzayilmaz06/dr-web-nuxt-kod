<script setup lang="ts">
// SAYFA (üst rota): /hesabim. İç içe (nested) rotaların kabuğu: alt sayfalar <NuxtPage /> içinde görünür.
//   /hesabim                   -> hesabim/index.vue (Kullanıcı Bilgilerim)
//   /hesabim/siparislerim      -> hesabim/siparislerim/index.vue
//   /hesabim/siparislerim/:id  -> hesabim/siparislerim/[id].vue
//   /hesabim/adreslerim, /favorilerim, /yorumlarim
// Buradaki ayarlar (layout: account, middleware: auth) bütün alt sayfalara geçer. Render: CSR.
definePageMeta({ layout: 'account', middleware: 'auth' })
useSeoMeta({ robots: 'noindex' })
</script>

<template>
  <NuxtPage />
</template>
