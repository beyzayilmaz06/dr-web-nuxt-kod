<script setup lang="ts">
// Organizma: Ana kategori vitrin sayfası (ör. /kategori/kitap, /kategori/elektronik).
// Gerçek sitede bu sayfalar ürün listesi değil, vitrin sayfasıdır:
// solda kategori listesi, sağda "Öne Çıkan Kategoriler" + büyük slider,
// altında kampanya kutuları ve ürün rafları.
// Bütün kutular ve raflar Express API'de hazırlanır (server-api/src/services/landing.ts);
// sayfa veriyi store'dan alıp "landing" prop'u ile verir. Kart olayları emit ile yukarı gider.
import { computed } from 'vue'
import type { Category, Landing, Product } from '#types'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import PromoBanner from '~/components/molecules/PromoBanner.vue'
import SectionHeader from '~/components/molecules/SectionHeader.vue'
import BannerSlider from '~/components/organisms/BannerSlider.vue'
import ProductCarousel from '~/components/organisms/ProductCarousel.vue'
import ProductImage from '~/components/atoms/ProductImage.vue'

const props = withDefaults(defineProps<{ category: Category; landing: Landing; favoriteIds?: number[] }>(), { favoriteIds: () => [] })
const emit = defineEmits<{ 'add-to-cart': [product: Product]; 'toggle-favorite': [product: Product]; 'quick-view': [product: Product] }>()
const addToCart = (p: Product) => emit('add-to-cart', p)
const toggleFavorite = (p: Product) => emit('toggle-favorite', p)
const quickView = (p: Product) => emit('quick-view', p)

const crumbs = computed(() => [{ label: 'Ana sayfa', to: '/' }, { label: props.category.title }])
// Şablonda kısa adlarla kullanmak için
const cats = computed(() => props.landing.cats)
const featured = computed(() => props.landing.featured)
const slides = computed(() => props.landing.slides)
const wide = computed(() => props.landing.wide)
const four = computed(() => props.landing.four)
const tiles = computed(() => props.landing.tiles)
const sections = computed(() => props.landing.sections)
const listsBefore = computed(() => props.landing.listsBefore)
const listsAfter = computed(() => props.landing.listsAfter)
</script>

<template>
  <div class="landing">
    <Breadcrumb :items="crumbs" />

    <!-- Üst bölüm: solda kategori listesi, sağda öne çıkanlar + slider -->
    <div class="landing__top">
      <aside class="landing__side">
        <h1 class="landing__title">{{ category.title }}</h1>
        <h2 class="landing__side-head">Kategoriler</h2>
        <ul class="landing__cats">
          <li v-for="c in cats" :key="c.to + c.label"><RouterLink :to="c.to">{{ c.label }}</RouterLink></li>
        </ul>
      </aside>

      <div class="landing__right">
        <section v-if="featured.length" class="landing__featured">
          <h3>Öne Çıkan Kategoriler</h3>
          <ul>
            <li v-for="f in featured" :key="f.label">
              <RouterLink :to="f.to" class="feat">
                <span class="feat__img"><ProductImage v-if="f.product" :product="f.product" :width="84" /></span>
                <span class="feat__label">{{ f.label }}</span>
              </RouterLink>
            </li>
          </ul>
        </section>

        <BannerSlider v-if="slides.length" :slides="slides" :height="360" />

        <div v-if="wide.length" class="landing__wide">
          <div v-for="b in wide" :key="b.title" class="landing__wide-item"><PromoBanner v-bind="b" size="sm" /></div>
        </div>
      </div>
    </div>

    <!-- Dörtlü kutu: solda büyük, sağda 2 küçük + 1 geniş -->
    <div v-if="four.length" class="landing__four">
      <div v-if="four[0]" class="four__big"><PromoBanner v-bind="four[0]" size="lg" /></div>
      <div class="four__right">
        <div v-for="b in four.slice(1, 3)" :key="b.title" class="four__small"><PromoBanner v-bind="b" /></div>
        <div v-if="four[3]" class="four__wide"><PromoBanner v-bind="four[3]" /></div>
      </div>
    </div>

    <!-- Kitap: haftanın öne çıkanları -->
    <ProductCarousel v-for="s in sections" :key="s.title" :title="s.title" link-text="Tümünü Göster" :link-to="s.to" :products="s.products" @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView" :favorite-ids="favoriteIds" />

    <!-- Kitap: 3x4 kampanya kutuları -->
    <div v-if="tiles.length" class="landing__tiles">
      <div v-for="t in tiles" :key="t.title" class="tile"><PromoBanner v-bind="t" size="sm" /></div>
    </div>

    <div v-if="landing.three.length" class="landing__tiles">
      <div v-for="t in landing.three" :key="t.title" class="tile"><PromoBanner v-bind="t" size="sm" light /></div>
    </div>

    <template v-for="l in listsBefore" :key="l.key">
      <section v-if="l.cover" class="landing__cover">
        <SectionHeader :title="l.title" link-text="Tümünü Göster" :to="l.to" />
        <div class="cover__row">
          <div class="cover__box"><PromoBanner :title="l.cover.title" :subtitle="l.title" :to="l.to" :color="l.cover.color" :product-image="l.cover.productImage" size="lg" /></div>
          <ProductCarousel class="cover__list" :per-view="3" :products="l.products" @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView" :favorite-ids="favoriteIds" />
        </div>
      </section>
      <ProductCarousel v-else :title="l.title" link-text="Tümünü Göster" :link-to="l.to" :products="l.products" @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView" :favorite-ids="favoriteIds" />
    </template>

    <div v-if="landing.three2.length" class="landing__tiles">
      <div v-for="t in landing.three2" :key="t.title" class="tile"><PromoBanner v-bind="t" size="sm" light /></div>
    </div>

    <template v-for="l in listsAfter" :key="l.key">
      <section v-if="l.cover" class="landing__cover">
        <SectionHeader :title="l.title" link-text="Tümünü Göster" :to="l.to" />
        <div class="cover__row">
          <div class="cover__box"><PromoBanner :title="l.cover.title" :subtitle="l.title" :to="l.to" :color="l.cover.color" :product-image="l.cover.productImage" size="lg" /></div>
          <ProductCarousel class="cover__list" :per-view="3" :products="l.products" @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView" :favorite-ids="favoriteIds" />
        </div>
      </section>
      <ProductCarousel v-else :title="l.title" link-text="Tümünü Göster" :link-to="l.to" :products="l.products" @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView" :favorite-ids="favoriteIds" />
    </template>
  </div>
</template>

<style scoped>
/* Ölçüler dr.com.tr kategori giriş sayfalarından (1846px ekran, içerik 316-1530px):
   sol sütun 210px; başlık 29px/700; "Kategoriler" 16px/600; öğeler 14px, 30px aralık.
   Öne Çıkan Kategoriler 28px/700, 116x116 görsel; slider 950x360;
   dörtlü kutu 592x447 + 2x288x218 + 592x213 (16px boşluk); üçlü kutular 389x191; kapak 491x475. */
.landing { padding-bottom: 60px; }
.landing__top { display: flex; gap: 38px; align-items: flex-start; }
.landing__side { flex: 0 0 210px; }
.landing__title { margin: 0 0 7.5px; font-size: 29px; font-weight: 700; line-height: 43.5px; color: var(--color-text); }
.landing__side-head { margin: 34px 0 10px; font-size: 16px; font-weight: 600; line-height: 24px; color: var(--color-text); }
.landing__cats { margin: 0; padding: 0; list-style: none; }
.landing__cats li { margin-bottom: 3px; }
.landing__cats a { display: block; padding: 3px 0; font-size: 14px; line-height: 21px; color: var(--color-text); }
.landing__cats a:hover { color: var(--color-primary); text-decoration: underline; }

.landing__right { flex: 1; min-width: 0; }
.landing__featured { margin-bottom: 30px; }
.landing__featured h3 { margin: 0 0 20px; font-size: 28px; font-weight: 700; line-height: 42px; color: var(--color-text); }
.landing__featured ul { display: flex; gap: 20px; margin: 0; padding: 0; list-style: none; overflow-x: auto; scrollbar-width: none; }
.feat { display: flex; flex-direction: column; align-items: center; width: 116px; gap: 10px; color: var(--color-text); }
.feat__img { width: 116px; height: 116px; display: flex; align-items: center; justify-content: center; background: #f3f6fa; overflow: hidden; }
.feat__label { font-size: 14px; font-weight: 600; line-height: 21px; text-align: center; }
.feat:hover .feat__label { color: var(--color-primary); }

.landing__wide { display: flex; gap: 16px; margin-top: 16px; }
.landing__wide-item { flex: 1; height: 141px; }

.landing__four { display: flex; gap: 16px; margin-top: 30px; }
.four__big { flex: 1; height: 447px; }
.four__right { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 218px 213px; gap: 16px; }
.four__wide { grid-column: 1 / 3; }

.landing__tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 30px; }
.tile { height: 191px; }

.landing__cover { margin: 30px 0; }
.cover__row { display: flex; gap: 16px; align-items: stretch; }
.cover__box { flex: 0 0 491px; height: 475px; }
.cover__list { flex: 1; min-width: 0; margin: 0; }

.cover__box, .tile, .four__big, .four__small, .four__wide, .landing__wide-item { min-width: 0; overflow: hidden; border-radius: 8px; }

@media (max-width: 900px) {
  .landing__top, .landing__four, .cover__row { flex-direction: column; align-items: stretch; }
  .landing__side { flex: none; }
  .landing__cats { display: flex; flex-wrap: wrap; gap: 4px 14px; }
  .landing__tiles { grid-template-columns: 1fr; }
  .four__big { height: 260px; }
  .cover__box { flex: none; height: 240px; }
  .landing__wide { flex-direction: column; }
}
</style>
