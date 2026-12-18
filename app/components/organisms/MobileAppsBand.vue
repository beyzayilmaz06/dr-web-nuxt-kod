<script setup lang="ts">
// Organizma: Footer üstündeki "Mobil Uygulamalar" bandı (dr.com.tr ölçüleri: 242px yükseklik,
// 113° açılı zemin: %60 açık mavi #d2e5fb, sonrası lacivert #084793; QR 116x116, mağaza düğmeleri 152x45).
// Telif kuralı gereği QR kod ve telefon görseli CSS ile çizilmiş temsili şekillerdir.
import AppStoreButton from '~/components/atoms/AppStoreButton.vue'

// Temsili QR deseni: 11x11 kare, sabit bir örüntüyle dolu/boş
const qr = Array.from({ length: 121 }, (_, i) => ((i * 7 + (i % 11) * 3) % 5 < 2) || [0, 1, 2, 10, 9, 8, 110, 111, 112].includes(i))
</script>

<template>
  <section class="apps">
    <div class="container apps__inner">
      <div class="apps__text">
        <h3 class="apps__title">Mobil Uygulamalar</h3>
        <p class="apps__desc">Binlerce kitap, teknoloji ürünü, hediye, müzik ve daha fazlası indirim kampanyalarıyla kültür, sanat ve eğlence dünyası D&amp;R'da!</p>
        <div class="apps__row">
          <span class="apps__qr" role="img" aria-label="Temsili QR kod"><i v-for="(on, i) in qr" :key="i" :class="{ on }" /></span>
          <div class="apps__stores">
            <AppStoreButton store="apple" />
            <AppStoreButton store="google" />
          </div>
        </div>
      </div>
      <div class="apps__phone" aria-hidden="true">
        <span class="apps__screen"><b>D&amp;R</b><small>Kültür, sanat ve eğlence</small></span>
      </div>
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
.apps__qr { display: grid; grid-template-columns: repeat(11, 1fr); gap: 1px; width: 116px; height: 116px; padding: 8px; border-radius: 6px; background: #fff; }
.apps__qr i { background: #fff; }
.apps__qr i.on { background: #0b1f3a; }
.apps__stores { display: flex; flex-direction: column; gap: 10px; }
.apps__phone { align-self: flex-end; width: 150px; height: 230px; margin-right: 110px; padding: 10px 8px 0; border-radius: 26px 26px 0 0; background: #0b1f3a; }
.apps__screen { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; height: 100%; border-radius: 18px 18px 0 0; background: #fff; color: var(--color-primary); }
.apps__screen b { padding: 2px 8px; background: var(--color-primary); color: #fff; font-size: 24px; font-weight: 900; }
.apps__screen small { font-size: 10px; color: #5e6a75; }
@media (max-width: 900px) {
  .apps { background: #d2e5fb; }
  .apps__text { flex: 1; }
  .apps__qr, .apps__phone { display: none; }
  .apps__title { font-size: 24px; }
}
</style>
