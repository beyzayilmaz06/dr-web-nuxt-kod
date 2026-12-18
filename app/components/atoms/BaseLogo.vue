<script setup>
// Atom: Logo. Gerçek sitedeki logo 85x65px.
// Orijinal logo dosyası görseller adımında public/images/logo.svg olarak konacak;
// dosya varsa o gösterilir, yoksa yazıyla çizilmiş yedek logo görünür.
import { ref } from 'vue'
const failed = ref(false)
const logoSrc = "/images/logo.svg" // public/ klasöründen (dosya henüz yok)
</script>

<template>
  <RouterLink to="/" class="logo" aria-label="D&R ana sayfa">
    <img v-if="!failed" :src="logoSrc" alt="D&R" class="logo__img" @error="failed = true" />
    <span v-else class="logo__fallback">
      <span class="logo__box">D<span class="logo__amp">&amp;</span>R</span>
      <span class="logo__store">STORE</span>
    </span>
  </RouterLink>
</template>

<style scoped>
.logo { display: inline-flex; width: 85px; height: 65px; align-items: center; justify-content: center; flex-shrink: 0; }
.logo__img { width: 85px; height: 65px; object-fit: contain; }
.logo__fallback { display: flex; flex-direction: column; align-items: center; }
.logo__box {
  padding: 2px 6px;
  background: var(--color-primary); color: #fff;
  font-size: 30px; font-weight: 900; letter-spacing: -1px; line-height: 1;
}
.logo__amp { color: var(--color-accent); }
.logo__store { margin-top: 3px; color: var(--color-primary); font-size: 10px; font-weight: 700; letter-spacing: 5px; }
</style>
