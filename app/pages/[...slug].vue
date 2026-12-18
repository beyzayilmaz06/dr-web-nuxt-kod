<script setup>
// Bilinmeyen adres (ör. /olmayan-sayfa) -> ana sayfaya yönlendir
import { navigateTo } from '#imports'
await navigateTo('/', { replace: true })
</script>

<template>
  <div />
</template>
