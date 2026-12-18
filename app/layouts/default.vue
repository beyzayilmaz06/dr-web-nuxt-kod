<script setup lang="ts">
// LAYOUT "default": Mağaza sayfalarının ortak kabuğu (header, kategori menüsü, footer).
// Ortadaki <slot /> adres değiştikçe değişen sayfadır (ana sayfa, kategori, ürün ...).
//
// Veri akışı: layout veriyi STORE'lardan alır, bileşenlere PROPS ile verir;
// bileşenlerden gelen olayları (emit: search, open-cart ...) dinleyip store'ları günceller.
import { ref } from 'vue'
import AppHeader from '~/components/organisms/AppHeader.vue'
import CategoryMenu from '~/components/organisms/CategoryMenu.vue'
import AppFooter from '~/components/organisms/AppFooter.vue'
import { useSiteStore } from '~/stores/site'
import { useCartStore } from '~/stores/cart'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { useStickyHeader } from '~/composables/useStickyHeader'
import { useSiteSearch } from '~/composables/useSiteSearch'

const site = useSiteStore()
const cart = useCartStore()
const auth = useAuthStore()
const ui = useUiStore()
const search = useSiteSearch()

// Yapışkan üst kısım (aşağı kaydırınca sabitlenir, yukarı kaydırınca menü de görünür)
const top = ref<HTMLElement | null>(null)
const { fixed, showMenu, spacer } = useStickyHeader(top)
</script>

<template>
  <div class="layout">
    <a href="#icerik" class="skip-link">İçeriğe geç</a>
    <div v-if="fixed" class="layout__spacer" :style="{ height: spacer + 'px' }"></div>
    <div ref="top" class="layout__top" :class="{ 'is-fixed': fixed, 'show-menu': showMenu }">
      <AppHeader
        :compact="fixed" :cart-count="cart.count" :user-name="auth.firstName"
        :announcement="site.data?.announcement" :announcement-bars="site.data?.announcementBars"
        :top-links="site.data?.topLinks" :suggestions="search.suggestions.value" :query="search.query.value"
        @search="search.onSearch" @suggest="search.onSuggest" @pick="search.onPick"
        @open-cart="ui.openDrawer('miniCart')" @open-menu="ui.openDrawer('mobileMenu')"
      />
      <CategoryMenu :categories="site.categories" />
    </div>
    <main id="icerik" class="layout__main">
      <slot />
    </main>
    <AppFooter :columns="site.footer.columns" :contact="site.footer.contact" :social="site.footer.social" />
  </div>
</template>

<style scoped>
.layout { overflow-x: clip; min-height: 100vh; display: flex; flex-direction: column; }
.layout__main { flex: 1; width: 100%; }
.layout__top { position: relative; z-index: 40; background: #fff; }
.layout__top.is-fixed { position: fixed; top: 0; left: 0; right: 0; animation: top-in .2s forwards; }
/* Sabitken menü gizli; yukarı kaydırınca görünür */
.layout__top.is-fixed:not(.show-menu) :deep(.menu) { display: none; }
@keyframes top-in { from { transform: translateY(-100%); } to { transform: none; } }
</style>
