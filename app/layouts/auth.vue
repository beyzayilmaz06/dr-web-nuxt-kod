<script setup lang="ts">
// LAYOUT "auth": Giriş, üye ol ve şifre sıfırlama sayfaları. Sade header (logo), ortada form kutusu,
// menü ve büyük footer yok; kullanıcı dikkati dağılmadan formu doldurur.
import LightHeader from '~/components/organisms/LightHeader.vue'
</script>

<template>
  <div class="auth-layout">
    <LightHeader :search="false">
      <NuxtLink to="/" class="auth-layout__back">‹ Alışverişe Dön</NuxtLink>
    </LightHeader>
    <main id="icerik" class="auth-layout__main">
      <slot />
    </main>
    <footer class="auth-layout__foot">
      <NuxtLink to="/sayfa/kullanim-kosullari">Kullanım Koşulları</NuxtLink>
      <NuxtLink to="/sayfa/gizlilik-politikasi">Gizlilik Politikası</NuxtLink>
      <NuxtLink to="/yardim">Yardım</NuxtLink>
      <span>Ders projesidir, gerçek alışveriş yapılmaz.</span>
    </footer>
  </div>
</template>

<style scoped>
.auth-layout { min-height: 100vh; display: flex; flex-direction: column; background: #f3f6fa; }
.auth-layout__main { flex: 1; display: flex; justify-content: center; align-items: flex-start; padding: 40px 16px 60px; }
.auth-layout__back { font-size: 14px; font-weight: 600; color: var(--color-primary); }
.auth-layout__foot { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 22px; padding: 18px; font-size: 13px; color: #5e6a75; background: #fff; border-top: 1px solid #e6eaef; }
.auth-layout__foot a { color: #5e6a75; }
.auth-layout__foot a:hover { color: var(--color-primary); }
</style>
