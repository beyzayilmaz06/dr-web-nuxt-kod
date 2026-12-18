<script setup>
// Organizma: Footer üstündeki "Mobil Uygulamalar" bandı (dr.com.tr ölçüleri: 242px yükseklik,
// 113° açılı zemin: %60 açık mavi #d2e5fb, sonrası lacivert #084793; QR 116x116, mağaza düğmeleri 152x45, telefon 300x270).
</script>

<template>
  <section class="apps">
    <div class="container apps__inner">
      <div class="apps__text">
        <h3 class="apps__title">Mobil Uygulamalar</h3>
        <p class="apps__desc">Binlerce kitap, teknoloji ürünü, hediye, müzik ve daha fazlası indirim kampanyalarıyla kültür, sanat ve eğlence dünyası D&amp;R'da!</p>
        <div class="apps__row">
          <img class="apps__qr" :src="'/images/app/footer-qr-code.png'" alt="Uygulama QR kodu" width="116" height="116" />
          <div class="apps__stores">
            <RouterLink to="/sayfa/mobil-uygulama"><img :src="'/images/app/footer-app-store.svg'" alt="App Store'dan İndirin" width="152" height="45" /></RouterLink>
            <RouterLink to="/sayfa/mobil-uygulama"><img :src="'/images/app/footer-play-store.svg'" alt="Google Play'den İndirin" width="152" height="45" /></RouterLink>
          </div>
        </div>
      </div>
      <img class="apps__phone" :src="'/images/app/footer-phone.webp'" alt="" width="300" height="270" />
    </div>
  </section>
</template>

<style scoped>
.apps { margin-top: 40px; background: linear-gradient(113deg, #d2e5fb 60%, #084793 0); }
.apps__inner { display: flex; align-items: flex-end; justify-content: space-between; min-height: 242px; }
.apps__text { flex: 0 0 640px; align-self: center; padding: 20px 0; }
.apps__title { margin: 0 0 8px; font-size: 30px; font-weight: 700; line-height: 1.3; color: var(--color-primary); }
.apps__desc { margin: 0 0 16px; font-size: 15px; line-height: 22px; color: #212529; }
.apps__row { display: flex; align-items: center; gap: 20px; }
.apps__qr { border-radius: 6px; background: #fff; }
.apps__stores { display: flex; flex-direction: column; gap: 10px; }
.apps__phone { align-self: flex-end; margin-right: 60px; }
@media (max-width: 900px) {
  .apps { background: #d2e5fb; }
  .apps__text { flex: 1; }
  .apps__qr, .apps__phone { display: none; }
  .apps__title { font-size: 24px; }
}
</style>
