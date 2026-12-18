<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import SectionHeader from '~/components/molecules/SectionHeader.vue'
import ProductCard from '~/components/molecules/ProductCard.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import type { Product, RouteTarget } from '#types'

// Organizma: Başlık + yatay kayan ürün kartları ("Çok Satanlar", "Yeni Çıkanlar" ...)
const props = withDefaults(defineProps<{
  products: Product[]
  title?: string
  linkText?: string
  buttonIcon?: 'plus' | 'cart'
  /** "Tümünü Göster" adresi */
  linkTo?: RouteTarget
  /** ekranda kaç kart görünsün */
  perView?: number
  /** gerçek sitedeki gibi kartlar ekranın sağ kenarına kadar uzanır */
  bleed?: boolean
  /** solda renkli kampanya kutusu (ör. Sevdiğin Parfümler) */
  banner?: { title: string; to: RouteTarget; color?: string } | null
  /** kaç ms'de bir kendiliğinden kaysın (0 = kapalı) */
  autoplay?: number
  /** kayma süresi (ms) */
  speed?: number
  pauseOnHover?: boolean
  favoriteIds?: number[]
}>(), { title: '', linkText: '', buttonIcon: 'plus', linkTo: '', perView: 5, bleed: false, banner: null, autoplay: 0, speed: 500, pauseOnHover: false, favoriteIds: () => [] })
defineEmits<{ 'add-to-cart': [product: Product]; 'toggle-favorite': [product: Product]; 'quick-view': [product: Product] }>()

// Gerçek sitedeki gibi: oka basınca kartlar bir ekran (görünen kart sayısı kadar) KAYARAK geçer.
// Kaydırma CSS transform + transition ile yapılır; adım = kart genişliği + 13px boşluk (ekrandan ölçülür).
const track = ref<HTMLElement | null>(null)
const pos = ref(0)       // en soldaki kartın sırası
const offset = ref(0)    // px cinsinden kayma
const measure = () => {
  const el = track.value
  const item = el?.querySelector<HTMLElement>('.carousel__item')
  if (!el || !item) return { step: 0, group: 1, count: 0, visible: 1 }
  const step = item.offsetWidth + 13
  // gerçek sitede her kayma bir grup kadar: 5'li raflarda 5, parfüm rafında 3
  const group = props.banner ? 3 : props.perView
  return { step, group, count: el.children.length, visible: Math.max(1, Math.floor(((el.parentElement?.clientWidth ?? 0) + 13) / step)) }
}
const apply = () => { offset.value = pos.value * measure().step }
const scroll = (dir: number) => {
  const { group, count, visible } = measure()
  const last = Math.max(0, count - Math.min(visible, group))
  let next = pos.value + dir * group
  // sona gelince başa, baştan geri basınca sona sarar (loop)
  if (next > last) next = pos.value >= last ? 0 : last
  if (next < 0) next = pos.value <= 0 ? last : 0
  pos.value = next
  apply()
}
// Otomatik kayma
let timer: ReturnType<typeof setInterval> | undefined
const hovering = ref(false)
const startAuto = () => {
  clearInterval(timer)
  if (props.autoplay > 0) timer = setInterval(() => { if (!document.hidden && !(props.pauseOnHover && hovering.value)) scroll(1) }, props.autoplay)
}
// Elle oka basınca sayaç baştan başlar (gerçek sitede de basınca hemen tekrar kaymaz)
const manual = (dir: number) => { scroll(dir); startAuto() }
// Dokunmatik: parmakla sağa/sola kaydırma
let touchX: number | null = null
const onTouchStart = (e: TouchEvent) => { touchX = e.touches[0]?.clientX ?? null }
const onTouchEnd = (e: TouchEvent) => {
  if (touchX === null) return
  const dx = (e.changedTouches[0]?.clientX ?? touchX) - touchX
  if (Math.abs(dx) > 40) manual(dx < 0 ? 1 : -1)
  touchX = null
}
onMounted(() => { window.addEventListener('resize', apply); startAuto() })
onBeforeUnmount(() => { window.removeEventListener('resize', apply); clearInterval(timer) })
</script>

<template>
  <section class="carousel" :class="{ 'carousel--bleed': bleed, 'carousel--banner': banner }" :style="{ '--per': banner ? 3 : perView }">
    <SectionHeader v-if="title" :title="title" :link-text="linkText" :to="linkTo" />
    <div class="carousel__row">
    <RouterLink v-if="banner" :to="banner.to" class="carousel__banner" :style="{ background: banner.color || '#8a1538' }"><span>{{ banner.title }}</span></RouterLink>
    <div class="carousel__wrap" @mouseenter="hovering = true" @mouseleave="hovering = false">
      <button class="carousel__arrow carousel__arrow--left" aria-label="Geri" @click="manual(-1)">
        <BaseIcon name="chevron-left" :size="22" />
      </button>

      <div class="carousel__viewport" @touchstart.passive="onTouchStart" @touchend="onTouchEnd">
      <div ref="track" class="carousel__track" :style="{ transform: `translateX(-${offset}px)`, transitionDuration: speed + 'ms' }">
        <div v-for="p in products" :key="p.id" class="carousel__item">
          <ProductCard :product="p" :button-icon="buttonIcon" :favorite="favoriteIds.includes(p.id)" @add-to-cart="$emit('add-to-cart', $event)" @toggle-favorite="$emit('toggle-favorite', $event)" @quick-view="$emit('quick-view', $event)" />
        </div>
      </div>
      </div>

      <button class="carousel__arrow carousel__arrow--right" aria-label="İleri" @click="manual(1)">
        <BaseIcon name="chevron-right" :size="22" />
      </button>
    </div>
    </div>
  </section>
</template>

<style scoped>
.carousel { margin: 30px 0; }
.carousel__wrap { position: relative; }
.carousel__viewport { overflow: hidden; margin: -10px; padding: 10px; } /* gölgeler kesilmesin */
.carousel__track {
  display: flex; gap: 13px;
  transition: transform .5s ease; /* oka basınca kayarak geçiş */
}
.carousel__item {
  /* Masaüstünde ekranda 5 kart (her biri ~230px, aralarında 13px) */
  flex: 0 0 calc((100% - (var(--per) - 1) * 13px) / var(--per));
  display: flex; /* kartlar aynı yükseklikte olsun */
}
.carousel__arrow {
  position: absolute; top: 45%; z-index: 2;
  width: 40px; height: 40px; border: 1px solid var(--color-border); border-radius: 50%;
  background: #fff; color: var(--color-dark);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
.carousel__arrow--left { left: -20px; }
.carousel__arrow--right { right: -20px; }

.carousel__row { display: flex; gap: 16px; }
.carousel__wrap { flex: 1; min-width: 0; }
.carousel__banner { flex: 0 0 480px; height: 480px; border-radius: 4px; overflow: hidden; }
.carousel__banner span { display: flex; align-items: flex-end; height: 100%; padding: 32px; color: #fff; font-size: 34px; font-weight: 800; line-height: 1.15; }
/* Kenara taşan raf: kartlar 230px, sağda ekranın kenarına kadar uzanır */
.carousel--bleed .carousel__viewport { margin-right: calc(50% - 50vw); padding-right: 0; }
.carousel--bleed .carousel__item { flex: 0 0 230px; }
.carousel--bleed .carousel__arrow--right { right: -20px; }
@media (max-width: 1024px) { .carousel__item { flex-basis: calc((100% - 2 * 13px) / 3); } }
@media (max-width: 600px) {
  .carousel__item { flex-basis: 45%; }
  .carousel__arrow { display: none; }
}
</style>
