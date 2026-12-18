<script setup lang="ts">
// Organizma: Sayfa sonu (dr.com.tr ölçüleri, 1440px):
// solda 900px'te 4'erli iki sıra link sütunu (başlık 14px/700 #5d5d5d, linkler 14px, başında "•");
// sağda 300px: iletişim (14px/600 #606060, ikonlu), Bizi Takip Edin, Mobil Uygulamalar, Güvenlik Sertifikaları;
// en altta 12px yasal linkler + telif yazısı + ödeme yöntemleri.
// Telif kuralı gereği logolar (sosyal medya, ödeme, sertifika) yazı ve CSS ile çizilir.
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import AppStoreButton from '~/components/atoms/AppStoreButton.vue'
import MobileAppsBand from './MobileAppsBand.vue'
import type { FooterColumn, FooterContact } from '#types'

withDefaults(defineProps<{ columns: FooterColumn[]; contact?: FooterContact[]; social?: string[]; hideApps?: boolean }>(), {
  contact: () => [], social: () => [], hideApps: false
})

const SOCIAL: Record<string, string> = { instagram: 'IG', tiktok: 'TT', youtube: 'YT', twitter: 'X', facebook: 'f' }
const PAYMENTS = ['VISA', 'Mastercard', 'TROY', 'AMEX', 'Havale/EFT', 'Kapıda Ödeme']
const year = new Date().getFullYear()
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
            <a v-if="c.href" :href="c.href" class="footer__contact-item">
              <BaseIcon :name="c.icon" :size="23" />
              <span>{{ c.label }}</span>
            </a>
            <RouterLink v-else :to="c.to ?? '/'" class="footer__contact-item">
              <BaseIcon :name="c.icon" :size="23" />
              <span>{{ c.label }}</span>
            </RouterLink>
          </template>
        </nav>

        <div class="footer__block">
          <h5 class="footer__side-title">Bizi Takip Edin</h5>
          <div class="footer__social">
            <RouterLink v-for="s in social" :key="s" to="/sayfa/sosyal-medya" :title="s" :aria-label="s" class="footer__social-item">{{ SOCIAL[s] ?? s.charAt(0) }}</RouterLink>
          </div>
        </div>

        <div class="footer__block">
          <h5 class="footer__side-title">Mobil Uygulamalar</h5>
          <div class="footer__apps">
            <AppStoreButton store="apple" size="sm" />
            <AppStoreButton store="google" size="sm" />
          </div>
        </div>

        <div class="footer__block">
          <h5 class="footer__side-title">Güvenlik Sertifikaları</h5>
          <RouterLink to="/sayfa/guvenlik-sertifikalari" class="footer__cert" title="Güvenlik Sertifikası">
            <span class="footer__cert-fb"><b>TR<br />GO</b><i>★</i></span>
          </RouterLink>
        </div>
      </aside>
    </div>
    </div>

    <!-- En alt: logo + yasal linkler + telif, altında ödeme logoları -->
    <div class="container footer__bottom">
      <div class="footer__legal">
        <RouterLink to="/" class="footer__logo" aria-label="D&R ana sayfa">
          <span class="footer__logo-fb">D&amp;R</span>
        </RouterLink>
        <div>
          <div class="footer__legal-links">
            <RouterLink to="/sayfa/bilgi-toplumu-hizmetleri">Bilgi Toplumu Hizmetleri</RouterLink>
            <RouterLink to="/sayfa/aydinlatma-metni">Kişisel Verilere İlişkin Aydınlatma Metni</RouterLink>
          </div>
          <p>© {{ year }} D&amp;R arayüz klonu. Ders ödevi için yapılmıştır, ticari amaç taşımaz.</p>
        </div>
      </div>
      <RouterLink to="/sayfa/odeme-yontemleri" class="footer__payments" title="Ödeme Yöntemleri">
        <span v-for="p in PAYMENTS" :key="p" class="footer__pay">{{ p }}</span>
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
.footer__contact-item :deep(svg) { margin-right: 13px; color: var(--color-primary); }
.footer__contact-item:hover { color: var(--color-primary); }
.footer__block { margin-bottom: 30px; }
.footer__side-title { margin: 0; padding-bottom: 10px; font-size: 14px; font-weight: 700; line-height: 21px; color: #5d5d5d; }
.footer__social { display: flex; gap: 8px; }
.footer__social-item { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 50%; background: var(--color-primary); color: #fff; font-size: 12px; font-weight: 700; }
.footer__social-item:hover { filter: brightness(1.2); }
.footer__apps { display: flex; flex-direction: column; gap: 15px; }
.footer__cert { display: inline-block; }
.footer__cert-fb { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border: 3px solid #1f9fe0; border-right-color: transparent; border-radius: 50%; color: #1f9fe0; font-size: 13px; line-height: 1; text-align: center; }
.footer__cert-fb i { position: absolute; top: -4px; right: -2px; font-style: normal; font-size: 16px; }
.footer__bottom { padding-top: 30px; padding-bottom: 30px; }
.footer__legal { display: flex; align-items: flex-start; font-size: 12px; line-height: 18px; }
.footer__logo { flex-shrink: 0; margin: 8px 20px 0 0; }
.footer__logo-fb { display: inline-block; padding: 0 3px; background: var(--color-primary); color: #fff; font-size: 11px; font-weight: 800; }
.footer__legal-links { display: flex; gap: 20px; }
.footer__legal p { margin: 0; }
.footer__legal a:hover { color: var(--color-primary); text-decoration: underline; }
.footer__payments { display: flex; align-items: center; gap: 3px; flex-wrap: wrap; margin-top: 15px; }
.footer__pay { display: inline-flex; align-items: center; height: 35px; padding: 0 12px; border: 1px solid #e3e8ee; border-radius: 6px; background: #fff; color: #253d4e; font-size: 12px; font-weight: 700; }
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
