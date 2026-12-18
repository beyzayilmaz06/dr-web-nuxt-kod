<script setup>
// SAYFA: Ana sayfa (/). Template (iskelet) + Organizmalar + Veri burada buluşur.
// Veri: catalog store -> GET /api/home (sunucuda RAM'deki JSON'lardan hazırlanır).
// SSR: useAsyncData sayesinde veri sunucuda çekilir, sayfa tarayıcıya hazır HTML olarak gelir.
// Bileşenler veriyi props ile alır; "sepete ekle" olayı emit ile buraya gelir, sayfa sepet store'unu çağırır.
import { computed } from 'vue'
import { useAsyncData } from '#imports'
import HomeTemplate from '@/components/templates/HomeTemplate.vue'
import HomeHero from '@/components/organisms/HomeHero.vue'
import DiscoverStrip from '@/components/organisms/DiscoverStrip.vue'
import ProductCarousel from '@/components/organisms/ProductCarousel.vue'
import TrendBooksBanner from '@/components/organisms/TrendBooksBanner.vue'
import ShowcaseTabs from '@/components/organisms/ShowcaseTabs.vue'
import BestSellerShelf from '@/components/organisms/BestSellerShelf.vue'
import BrandShowcase from '@/components/organisms/BrandShowcase.vue'
import StoryStrip from '@/components/organisms/StoryStrip.vue'
import BannerTiles from '@/components/organisms/BannerTiles.vue'
import EventsStrip from '@/components/organisms/EventsStrip.vue'

import { useCatalogStore } from '@/stores/catalog'
import { useCartStore } from '@/stores/cart'

const catalog = useCatalogStore()
const cart = useCartStore()

await useAsyncData('home', () => catalog.fetchHome())
const data = computed(() => catalog.home)
const lists = computed(() => data.value?.lists || {})

// Sepete ekle: kart -> karusel (emit) -> sayfa -> sepet store'u (Pinia) -> header'daki sayı
const addToCart = (p) => cart.add(p)
</script>

<template>
  <HomeTemplate v-if="data">

    <template #hero>
      <HomeHero :slides="data.slides" :deals="data.deals" :background="data.home.heroBackground" :deal-background="data.home.dealBackground" />
    </template>

    <!-- Sıra ve görünüş dr.com.tr ana sayfasıyla aynı (1440px'te ölçüldü) -->
    <DiscoverStrip id="kesfet" :items="data.discover" />
    <ProductCarousel title="Sizin İçin Seçtiklerimiz" bleed :autoplay="2500" :speed="1500" :products="lists.forYou" @add-to-cart="addToCart" />
    <BrandShowcase :data="data.home.brands" :products="data.brandProducts" @add-to-cart="addToCart" />
    <TrendBooksBanner :books="data.trendCovers" />
    <ShowcaseTabs :tabs="data.showcaseTabs" :items-by-tab="data.showcase" @add-to-cart="addToCart" />
    <ProductCarousel title="En Yeniler" bleed :autoplay="2500" :speed="1500" :products="lists.newest" @add-to-cart="addToCart" />
    <ProductCarousel title="Sevdiğin Parfümler D&R'da" :banner="data.home.perfumeBanner" :products="lists.perfumes" @add-to-cart="addToCart" />
    <BestSellerShelf :books="lists.shelf" />
    <ProductCarousel title="Öne Çıkan Kitaplar" link-text="Tümünü Göster ›" link-to="/kategori/kitap/son-1-ayda-cikmis-kitaplar" :products="lists.featured" button-icon="cart" :autoplay="8000" :speed="1000" @add-to-cart="addToCart" />
    <StoryStrip :items="data.home.stories" />
    <BannerTiles :items="data.home.tiles[0]" />
    <ProductCarousel title="En Sevilen Oyuncaklar" link-text="Tümünü Göster ›" link-to="/kategori/hobi-oyuncak/cok-satanlar" :products="lists.toys" button-icon="cart" :autoplay="8000" :speed="1000" @add-to-cart="addToCart" />
    <BannerTiles :items="data.home.tiles[1]" />
    <BannerTiles :items="data.home.tiles[2]" />
    <ProductCarousel title="Manga / Çizgi Roman" :autoplay="8000" :speed="1000" link-text="Tümünü Göster ›" link-to="/kategori/kitap/manga" :products="lists.manga" button-icon="cart" @add-to-cart="addToCart" />
    <ProductCarousel title="Haftanın Fırsatları" :autoplay="8000" :speed="1000" link-text="Tümünü Göster ›" link-to="/kategori/kampanyalar/super-firsatlar" :products="lists.weeklyDeals" button-icon="cart" @add-to-cart="addToCart" />
    <EventsStrip :banners="data.events" />
  </HomeTemplate>
</template>
