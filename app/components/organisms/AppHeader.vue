<script setup lang="ts">
// Organizma: Sitenin üst kısmı (dr.com.tr 1440px ölçüleri):
// 1) kampanya şeridi (60px)  2) sağa yaslı küçük linkler  3) logo + arama + kullanıcı linkleri
// Veriyi props ile alır, olayları emit eder (arama, öneri, sepet çekmecesi, mobil menü).
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import BaseLogo from '~/components/atoms/BaseLogo.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import SearchBar from '~/components/molecules/SearchBar.vue'
import HeaderAction from '~/components/molecules/HeaderAction.vue'
import type { AnnouncementBar, RouteTarget, SearchSuggestion } from '#types'

const props = withDefaults(defineProps<{
  cartCount?: number
  userName?: string
  announcement?: string
  announcementBars?: AnnouncementBar[]
  topLinks?: { label: string; to: RouteTarget }[]
  suggestions?: SearchSuggestion[]
  query?: string
  compact?: boolean
}>(), { cartCount: 0, userName: '', announcement: '', announcementBars: () => [], topLinks: () => [], suggestions: () => [], query: '', compact: false })

defineEmits<{ search: [q: string]; suggest: [q: string]; pick: [id: number]; 'open-cart': []; 'open-menu': [] }>()

// Kampanya şeritleri 5 saniyede bir değişir (gerçek sitedeki görseller yerine renkli zemin + yazı)
const barIndex = ref(0)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  timer = setInterval(() => { if (props.announcementBars.length > 1) barIndex.value = (barIndex.value + 1) % props.announcementBars.length }, 5000)
})
onBeforeUnmount(() => clearInterval(timer))
const currentBar = computed(() => props.announcementBars[barIndex.value])
const barStyle = (b: AnnouncementBar) => ({ background: `linear-gradient(90deg, ${b.bg} 50%, ${b.bgRight || b.bg} 50%)` })
</script>

<template>
  <header class="header" :class="{ 'header--compact': compact }">
    <div v-if="announcementBars.length && !compact" class="header__bars">
      <Transition name="bar-fade">
        <RouterLink v-if="currentBar" :key="barIndex" :to="currentBar.to" class="header__promo" :style="barStyle(currentBar)">{{ currentBar.alt }}</RouterLink>
      </Transition>
    </div>
    <RouterLink v-else-if="announcement && !compact" to="/kampanyalar" class="header__promo">{{ announcement }}</RouterLink>

    <!-- Üst linkler: tam genişlikte ince alt çizgi (#f1f1f1), 36px -->
    <div v-if="topLinks.length && !compact" class="header__top">
      <div class="container header__links">
        <RouterLink v-for="link in topLinks" :key="link.label" :to="link.to">{{ link.label }}</RouterLink>
      </div>
    </div>

    <div class="header__center">
      <div class="container header__main">
        <button type="button" class="header__burger" aria-label="Menüyü aç" @click="$emit('open-menu')"><BaseIcon name="menu" :size="26" /></button>
        <BaseLogo />
        <div class="header__search">
          <SearchBar :suggestions="suggestions" :query="query" @search="$emit('search', $event)" @type="$emit('suggest', $event)" @pick="$emit('pick', $event)" />
        </div>
        <nav class="header__actions" aria-label="Kullanıcı menüsü">
          <HeaderAction v-if="!compact" icon="user-o" :size="25" color="#757575" :to="userName ? '/hesabim' : '/login'" :label="userName ? `Hesabım (${userName})` : 'Giriş / Kayıt Ol'" />
          <HeaderAction icon="heart-o" :size="26" color="#07152d" to="/hesabim/favorilerim" label="Favori Listem" />
          <HeaderAction icon="cart-o" :size="27" color="#07152d" label="Sepetim" :count="cartCount" @click="$emit('open-cart')" />
        </nav>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header { background: #fff; }
/* Sabitlenme App.vue'de (layout__top): aşağı kayınca sadece orta satır görünür */
.header__promo {
  display: flex; align-items: center; justify-content: center; padding: 0 16px; text-align: center;
  height: 60px;
  background: #7197aa; color: #fff;
  font-size: 22px; font-weight: 700;
}
.header__bars { position: relative; height: 60px; overflow: hidden; background: #6f95a8; }
.header__bars .header__promo { position: absolute; inset: 0; }
.bar-fade-enter-active, .bar-fade-leave-active { transition: opacity .6s; }
.bar-fade-enter-from, .bar-fade-leave-to { opacity: 0; }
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
.header__burger { display: none; padding: 0; margin-right: 8px; border: none; background: none; color: var(--color-primary); }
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
  .header__burger { display: block; }
  .header__search { order: 3; flex-basis: 100%; margin: 0; }
  .header__actions :deep(.action__label) { display: none; }
}
</style>
