<script setup>
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import MobileAppsBand from '@/components/organisms/MobileAppsBand.vue'
import { reactive } from 'vue'

// Organizma: Sayfa sonu (dr.com.tr ölçüleri, 1440px):
// solda 900px'te 4'erli iki sıra link sütunu (başlık 14px/700 #5d5d5d, linkler 14px, başında "•");
// sağda 300px: iletişim (14px/600 #606060, ikonlu), Bizi Takip Edin, Mobil Uygulamalar, Güvenlik Sertifikaları;
// en altta 12px yasal linkler + telif yazısı + ödeme logoları.
defineProps({
  columns: { type: Array, required: true }, // [{ title, to, links: [{ label, to }] }] (adresler sunucuda hazırlanır)
  contact: { type: Array, default: () => [] },
  social: { type: Array, default: () => [] },
  payments: { type: Array, default: () => [] },
  hideApps: { type: Boolean, default: false } // sepet sayfasında Mobil Uygulamalar bandı yok
})
// Görsel dosyası yoksa (henüz kaydedilmediyse) yedek görünüm
const noImg = reactive({})
</script>

<template>
  <footer class="footer">
    <MobileAppsBand v-if="!hideApps" />

    <div class="footer__rule">
    <div class="container footer__grid">
      <!-- Sol 900px: 4'lü iki sıra link sütunu -->
      <div class="footer__columns">
        <div v-for="col in columns" :key="col.title" class="footer__col">
          <h4 class="footer__title"><RouterLink :to="col.to">{{ col.title }}</RouterLink></h4>
          <ul>
            <li v-for="link in col.links" :key="link.label"><RouterLink :to="link.to">{{ link.label }}</RouterLink></li>
          </ul>
        </div>
      </div>

      <!-- Sağ 300px: iletişim, sosyal medya, uygulamalar, sertifika -->
      <aside class="footer__side">
        <nav class="footer__contact">
          <template v-for="c in contact" :key="c.label">
            <component :is="c.href ? 'a' : 'RouterLink'" :href="c.href" :to="c.href ? undefined : c.to" class="footer__contact-item">
              <img v-if="c.img && !noImg[c.label]" :src="c.img" alt="" class="footer__contact-icon" @error="noImg[c.label] = true" />
              <BaseIcon v-else :name="c.icon" :size="23" />
              <span>{{ c.label }}</span>
            </component>
          </template>
        </nav>

        <div class="footer__block">
          <h5 class="footer__side-title">Bizi Takip Edin</h5>
          <div class="footer__social">
            <RouterLink v-for="s in social" :key="s" to="/sayfa/sosyal-medya" :title="s"><img :src="`/images/footer/${s}.svg`" :alt="s" width="32" height="32" /></RouterLink>
          </div>
        </div>

        <div class="footer__block">
          <h5 class="footer__side-title">Mobil Uygulamalar</h5>
          <div class="footer__apps">
            <RouterLink to="/sayfa/mobil-uygulama"><img :src="'/images/app/footer-app-store.svg'" alt="App Store'dan İndirin" /></RouterLink>
            <RouterLink to="/sayfa/mobil-uygulama"><img :src="'/images/app/footer-play-store.svg'" alt="Google Play'den İndirin" /></RouterLink>
          </div>
        </div>

        <div class="footer__block">
          <h5 class="footer__side-title">Güvenlik Sertifikaları</h5>
          <RouterLink to="/sayfa/guvenlik-sertifikalari" class="footer__cert" title="Güvenlik Sertifikası">
            <img v-if="!noImg.trgo" :src="'/images/footer/trgologo.png'" alt="TRGO" width="56" height="56" @error="noImg.trgo = true" />
            <span v-else class="footer__cert-fb"><b>TR<br />GO</b><i>★</i></span>
          </RouterLink>
        </div>
      </aside>
    </div>
    </div>

    <!-- En alt: logo + yasal linkler + telif, altında ödeme logoları -->
    <div class="container footer__bottom">
      <div class="footer__legal">
        <RouterLink to="/" class="footer__logo" aria-label="D&R ana sayfa">
          <img v-if="!noImg.logo" :src="'/images/footer/dr-logo.svg'" alt="D&R" width="40" height="18" @error="noImg.logo = true" />
          <span v-else class="footer__logo-fb">D&amp;R</span>
        </RouterLink>
        <div>
          <div class="footer__legal-links">
            <RouterLink to="/sayfa/bilgi-toplumu-hizmetleri">Bilgi Toplumu Hizmetleri</RouterLink>
            <RouterLink to="/sayfa/aydinlatma-metni">Kişisel Verilere İlişkin Aydınlatma Metni</RouterLink>
          </div>
          <p>© {{ new Date().getFullYear() }} D&amp;R ana sayfa klonu. Ders ödevi için yapılmıştır, ticari amaç taşımaz.</p>
        </div>
      </div>
      <RouterLink to="/sayfa/odeme-yontemleri" class="footer__payments" title="Ödeme Yöntemleri">
        <img v-for="p in payments" :key="p" :src="`/images/footer/${p}.webp`" alt="" height="35" />
      </RouterLink>
    </div>
  </footer>
</template>

<style scoped>
/* Ölçüler dr.com.tr 1440px: üstte 1px #f1f1f1 çizgi; 900px + 300px ızgara */
.footer { color: #606060; font-size: 14px; }
.footer__rule { border-top: 1px solid #f1f1f1; border-bottom: 1px solid #f1f1f1; }
.footer__grid { display: grid; grid-template-columns: 900px 300px; justify-content: space-between; }
.footer__columns {
  display: grid; grid-template-columns: repeat(4, 220px); row-gap: 50px; align-content: start;
  margin-left: -8px; padding: 30px 0 30px; border-right: 1px solid #f1f1f1;
}
.footer__col { padding: 0 8px; }
.footer__title { margin: 0; padding-bottom: 10px; font-size: 14px; font-weight: 700; line-height: 21px; color: #5d5d5d; }
.footer__col ul { margin: 0; padding-left: 15px; list-style: disc; }
.footer__col li { margin-bottom: 8px; font-size: 14px; line-height: 22.4px; color: #606060; }
.footer__col li::marker { font-size: 12px; }
.footer__col a:hover, .footer__title a:hover { color: var(--color-primary); }
.footer__side { padding: 30px 0 30px 35px; }
.footer__contact { display: flex; flex-direction: column; gap: 20px; margin-bottom: 58px; }
.footer__contact-item { display: flex; align-items: center; min-height: 25px; font-size: 14px; font-weight: 600; line-height: 17px; color: #606060; }
.footer__contact-icon { width: 25px; height: 25px; margin-right: 13px; object-fit: contain; }
.footer__contact-item :deep(svg) { margin-right: 13px; color: var(--color-primary); }
.footer__contact-item:hover { color: var(--color-primary); }
.footer__block { margin-bottom: 30px; }
.footer__side-title { margin: 0; padding-bottom: 10px; font-size: 14px; font-weight: 700; line-height: 21px; color: #5d5d5d; }
.footer__social { display: flex; gap: 8px; }
.footer__social img { width: 32px; height: 32px; }
.footer__apps { display: flex; flex-direction: column; gap: 15px; }
.footer__apps img { width: 147px; height: 43px; }
.footer__cert { display: inline-block; }
.footer__cert img { display: block; width: 56px; height: 56px; object-fit: contain; }
.footer__cert-fb { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border: 3px solid #1f9fe0; border-right-color: transparent; border-radius: 50%; color: #1f9fe0; font-size: 13px; line-height: 1; text-align: center; }
.footer__cert-fb i { position: absolute; top: -4px; right: -2px; font-style: normal; font-size: 16px; }
.footer__bottom { padding-top: 30px; padding-bottom: 30px; }
.footer__legal { display: flex; align-items: flex-start; font-size: 12px; line-height: 18px; }
.footer__logo { flex-shrink: 0; margin: 8px 20px 0 0; }
.footer__logo img { display: block; width: 40px; height: 18px; object-fit: contain; }
.footer__logo-fb { display: inline-block; padding: 0 3px; background: var(--color-primary); color: #fff; font-size: 11px; font-weight: 800; }
.footer__legal-links { display: flex; gap: 20px; }
.footer__legal p { margin: 0; }
.footer__legal a:hover { color: var(--color-primary); text-decoration: underline; }
.footer__payments { display: flex; align-items: center; gap: 3px; flex-wrap: wrap; margin-top: 15px; }
.footer__payments img { width: auto; height: 35px; }
@media (max-width: 1240px) {
  .footer__grid { grid-template-columns: 1fr 280px; }
  .footer__columns { grid-template-columns: repeat(4, 1fr); }
}
@media (max-width: 900px) {
  .footer__grid { grid-template-columns: 1fr; }
  .footer__columns { grid-template-columns: 1fr 1fr; border-right: none; margin-left: 0; }
  .footer__side { padding-left: 0; }
}
</style>
