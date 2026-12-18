<script setup>
import BaseLogo from '@/components/atoms/BaseLogo.vue'
import SearchBar from '@/components/molecules/SearchBar.vue'
import HeaderAction from '@/components/molecules/HeaderAction.vue'
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'

// Organizma: Sitenin üst kısmı (dr.com.tr 1440px ölçüleri):
// 1) reklam şeridi (60px)  2) sağa yaslı küçük linkler  3) logo + arama + kullanıcı linkleri
const props = defineProps({
  cartCount: { type: Number, default: 0 },
  userName: { type: String, default: '' }, // giriş yapıldıysa ad (yerel sahte üyelik)
  announcement: { type: String, default: '' },
  // Üst kampanya şeritleri (2280x120 görseller, 60px yükseklikte ortalanır); birden çoksa 5 sn'de bir değişir
  announcementBars: { type: Array, default: () => [] }, // [{ src, to, bg, alt }]
  topLinks: { type: Array, default: () => [] }, // [{ label, to }] (adresler sunucuda hazırlanır)
  suggestions: { type: Array, default: () => [] }, // arama önerileri (sayfa/layout store'dan çeker)
  query: { type: String, default: '' }, // arama sayfasındaysa aranan kelime
  compact: { type: Boolean, default: false } // sayfa aşağı kayınca: sadece logo + arama + Favori/Sepet
})
// search: arama yap, suggest: yazılan kelime için öneri iste (üst bileşen store'dan çeker)
defineEmits(['search', 'suggest'])

// Şerit görsellerinden yüklenebilenleri göster (dosyası olmayan atlanır)
const bars = ref([])
const barIndex = ref(0)
let barTimer = null
const loadBars = () => {
  bars.value = []
  props.announcementBars.forEach((b) => {
    const img = new Image()
    img.onload = () => { bars.value = props.announcementBars.filter((x) => x === b || bars.value.includes(x)) }
    img.src = b.src
  })
}
watch(() => props.announcementBars, loadBars)
// Görselin iki yanındaki boşluk, görselin kenar renkleriyle doldurulur (sol yarı / sağ yarı)
const barStyle = (b) => ({
  backgroundImage: `url(${b.src}), linear-gradient(90deg, ${b.bg} 50%, ${b.bgRight || b.bg} 50%)`,
  backgroundSize: 'auto 100%, 100% 100%'
})
onMounted(() => {
  loadBars()
  barTimer = setInterval(() => { if (bars.value.length > 1) barIndex.value = (barIndex.value + 1) % bars.value.length }, 5000)
})
onBeforeUnmount(() => clearInterval(barTimer))
</script>

<template>
  <header class="header" :class="{ 'header--compact': compact }">
    <!-- Gerçek sitede burada 60px yüksekliğinde reklam görseli var (görseller adımında konacak) -->
    <div v-if="bars.length && !compact" class="header__bars">
      <Transition name="bar-fade">
        <RouterLink :key="bars[barIndex % bars.length].src" :to="bars[barIndex % bars.length].to" class="header__promo header__promo--img"
          :style="barStyle(bars[barIndex % bars.length])" :aria-label="bars[barIndex % bars.length].alt" />
      </Transition>
    </div>
    <RouterLink v-else-if="announcement && !compact" to="/kategori/kampanyalar" class="header__promo">{{ announcement }}</RouterLink>

    <!-- Üst linkler: tam genişlikte ince alt çizgi (#f1f1f1), 36px -->
    <div v-if="topLinks.length && !compact" class="header__top">
      <div class="container header__links">
        <RouterLink v-for="link in topLinks" :key="link.label" :to="link.to">{{ link.label }}</RouterLink>
      </div>
    </div>

    <div class="header__center">
      <div class="container header__main">
        <BaseLogo />
        <div class="header__search">
          <SearchBar :suggestions="suggestions" :query="query" @search="$emit('search', $event)" @type="$emit('suggest', $event)" />
        </div>
        <nav class="header__actions">
          <HeaderAction v-if="!compact" icon="user-o" :size="25" color="#757575" :to="userName ? '/hesabim' : '/login'" :label="userName ? `Hesabım (${userName})` : 'Giriş / Kayıt Ol'" />
          <HeaderAction icon="heart-o" :size="26" color="#07152d" to="/favori-listem" label="Favori Listem" />
          <HeaderAction icon="cart-o" :size="27" color="#07152d" to="/sepetim" label="Sepetim" :count="cartCount" />
        </nav>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header { background: #fff; }
/* Sabitlenme App.vue'de (layout__top): aşağı kayınca sadece orta satır görünür */
.header__promo {
  display: flex; align-items: center; justify-content: center;
  height: 60px;
  background: #7197aa; color: #fff;
  font-size: 22px; font-weight: 700;
}
.header__bars { position: relative; height: 60px; overflow: hidden; background: #6f95a8; }
.header__bars .header__promo { position: absolute; inset: 0; }
.bar-fade-enter-active, .bar-fade-leave-active { transition: opacity .6s; }
.bar-fade-enter-from, .bar-fade-leave-to { opacity: 0; }
.header__promo--img { background-size: auto 100%; background-position: center; background-repeat: no-repeat; }
.header__top { height: 36px; border-bottom: 1px solid #f1f1f1; }
.header__links {
  display: flex; justify-content: flex-end; gap: 30px;
  padding-top: 8px; padding-bottom: 0;
}
.header__links a { font-size: 12px; font-weight: 600; line-height: 18px; color: var(--color-top-link); }
.header__links a:hover { color: var(--color-primary); }

.header__center { padding: 10px 0; background: #fff; border-bottom: 1px solid #f1f1f1; }
/* Sabit (kompakt) hal: 68px, logo 47px yüksekliğe küçülür */
.header--compact .header__center { padding: 10px 0; }
.header--compact .header__main { height: 47px; }
.header--compact :deep(.logo), .header--compact :deep(.logo__img) { height: 47px; }

.header__main { display: flex; align-items: center; height: 65px; }
.header__search { width: 457px; margin-left: 134px; }
.header__actions { display: flex; align-items: center; gap: 35px; margin-left: auto; }

@media (max-width: 1100px) {
  .header__search { flex: 1; width: auto; margin: 0 24px; }
  .header__actions { gap: 20px; }
}
@media (max-width: 768px) {
  .header__promo { height: 44px; font-size: 14px; }
  .header__bars { height: 44px; }
  .header__top { display: none; }
  .header__main { flex-wrap: wrap; height: auto; gap: 10px; }
  .header__search { order: 3; flex-basis: 100%; margin: 0; }
  .header__actions :deep(.action__label) { display: none; }
}
</style>
