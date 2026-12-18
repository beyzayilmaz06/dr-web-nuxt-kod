<script setup lang="ts">
// SAYFA: Ana sayfa (/). Render: SSR (nuxt.config routeRules).
// Template (iskelet) + Organizmalar + Veri burada buluşur.
// Veri: catalog store -> Express GET /api/home. useAsyncData sayesinde SSR'da sunucuda çekilir.
// Bileşenler veriyi props ile alır; kart olayları (sepete ekle, favori, hızlı bakış) emit ile buraya gelir.
import { computed } from 'vue'
import HomeTemplate from '~/components/templates/HomeTemplate.vue'
import HomeHero from '~/components/organisms/HomeHero.vue'
import DiscoverStrip from '~/components/organisms/DiscoverStrip.vue'
import ProductCarousel from '~/components/organisms/ProductCarousel.vue'
import TrendBooksBanner from '~/components/organisms/TrendBooksBanner.vue'
import ShowcaseTabs from '~/components/organisms/ShowcaseTabs.vue'
import BestSellerShelf from '~/components/organisms/BestSellerShelf.vue'
import BrandShowcase from '~/components/organisms/BrandShowcase.vue'
import StoryStrip from '~/components/organisms/StoryStrip.vue'
import BannerTiles from '~/components/organisms/BannerTiles.vue'
import EventsStrip from '~/components/organisms/EventsStrip.vue'
import BaseSkeleton from '~/components/atoms/BaseSkeleton.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useCart } from '~/composables/useCart'
import { useSeo } from '~/composables/useSeo'

const catalog = useCatalogStore()
const { addToCart, toggleFavorite, quickView, favorites } = useCart()

const { data, status, refresh } = await useAsyncData('home', () => catalog.fetchHome())
const favoriteIds = computed(() => favorites.items.map((p) => p.id))
const cardEvents = { 'add-to-cart': addToCart, 'toggle-favorite': toggleFavorite, 'quick-view': quickView }

useSeo({
  title: () => 'Kitap, Müzik, Hobi ve Elektronik',
  description: () => 'Kitaptan elektroniğe binlerce ürün, kampanyalar ve çok satanlar. Ders projesi olarak hazırlanmış bir D&R klonu.'
})
</script>

<template>
  <div class="home-page">
    <!-- Yükleniyor durumu: iskelet kutular -->
    <div v-if="status === 'pending' && !data" class="container home-state">
      <BaseSkeleton height="291px" />
      <BaseSkeleton height="200px" />
    </div>
    <!-- Hata durumu -->
    <div v-else-if="!data" class="container home-state">
      <BaseAlert type="error">Ana sayfa yüklenemedi. API sunucusu çalışıyor mu?</BaseAlert>
      <BaseButton @click="refresh()">Tekrar Dene</BaseButton>
    </div>

    <HomeTemplate v-else>
      <template #hero>
        <HomeHero :slides="data.slides" :deals="data.deals" />
      </template>

      <!-- Sıra dr.com.tr ana sayfasıyla aynı -->
      <DiscoverStrip id="kesfet" :items="data.discover" />
      <ProductCarousel title="Sizin İçin Seçtiklerimiz" bleed :autoplay="2500" :speed="1500" :products="data.lists.forYou" :favorite-ids="favoriteIds" v-on="cardEvents" />
      <BrandShowcase :data="data.home.brands" :products="data.brandProducts" :favorite-ids="favoriteIds" v-on="cardEvents" />
      <TrendBooksBanner :books="data.trendCovers" />
      <ShowcaseTabs :tabs="data.showcaseTabs" :items-by-tab="data.showcase" :favorite-ids="favoriteIds" v-on="cardEvents" />
      <ProductCarousel title="En Yeniler" bleed :autoplay="2500" :speed="1500" :products="data.lists.newest" :favorite-ids="favoriteIds" v-on="cardEvents" />
      <ProductCarousel
        title="Sevdiğin Parfümler" :banner="{ title: 'Sevdiğin Parfümler', to: data.home.perfumeBanner.to, color: '#6b2d5c' }"
        :products="data.lists.perfumes" :favorite-ids="favoriteIds" v-on="cardEvents"
      />
      <BestSellerShelf :books="data.lists.shelf" />
      <ProductCarousel title="Öne Çıkan Kitaplar" link-text="Tümünü Göster ›" link-to="/kategori/kitap/son-1-ayda-cikmis-kitaplar" :products="data.lists.featured" button-icon="cart" :autoplay="8000" :speed="1000" :favorite-ids="favoriteIds" v-on="cardEvents" />
      <StoryStrip :items="data.home.stories" />
      <BannerTiles v-if="data.home.tiles[0]" :items="data.home.tiles[0]" />
      <ProductCarousel title="En Sevilen Oyuncaklar" link-text="Tümünü Göster ›" link-to="/kategori/hobi-oyuncak/cok-satanlar" :products="data.lists.toys" button-icon="cart" :autoplay="8000" :speed="1000" :favorite-ids="favoriteIds" v-on="cardEvents" />
      <BannerTiles v-if="data.home.tiles[1]" :items="data.home.tiles[1]" />
      <BannerTiles v-if="data.home.tiles[2]" :items="data.home.tiles[2]" />
      <ProductCarousel title="Manga / Çizgi Roman" :autoplay="8000" :speed="1000" link-text="Tümünü Göster ›" link-to="/kategori/kitap/manga" :products="data.lists.manga" button-icon="cart" :favorite-ids="favoriteIds" v-on="cardEvents" />
      <ProductCarousel title="Haftanın Fırsatları" :autoplay="8000" :speed="1000" link-text="Tümünü Göster ›" link-to="/kampanya/indirimli-urunler" :products="data.lists.weeklyDeals" button-icon="cart" :favorite-ids="favoriteIds" v-on="cardEvents" />
      <EventsStrip :banners="data.events" />
    </HomeTemplate>
  </div>
</template>

<style scoped>
.home-state { display: grid; gap: 16px; padding: 30px 8px; }
</style>
