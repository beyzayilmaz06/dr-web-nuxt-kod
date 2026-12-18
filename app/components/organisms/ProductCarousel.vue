<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import SectionHeader from '@/components/molecules/SectionHeader.vue'
import ProductCard from '@/components/molecules/ProductCard.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'

// Organizma: Başlık + yatay kayan ürün kartları ("Çok Satanlar", "Yeni Çıkanlar" ...)
const props = defineProps({
  title: { type: String, default: '' },
  linkText: { type: String, default: '' },
  buttonIcon: { type: String, default: 'plus' },
  linkTo: { type: [String, Object], default: '' }, // "Tümünü Göster" adresi
  perView: { type: Number, default: 5 },           // ekranda kaç kart görünsün
  bleed: { type: Boolean, default: false },        // gerçek sitedeki gibi kartlar ekranın sağ kenarına kadar uzanır (230px kart)
  banner: { type: Object, default: null },         // { image, to }: solda 480x480 görsel (ör. Sevdiğin Parfümler)
  products: { type: Array, required: true },
  // Gerçek sitedeki (swiper) ayarlar: autoplay = kaç ms'de bir kendiliğinden kaysın (0 = kapalı),
  // speed = kayma süresi (ms). Oklar ve otomatik kayma her seferinde görünen kart sayısı (5) kadar ilerler.
  autoplay: { type: Number, default: 0 },
  speed: { type: Number, default: 500 },
  pauseOnHover: { type: Boolean, default: false }
})
defineEmits(['add-to-cart'])

// Gerçek sitedeki gibi: oka basınca kartlar bir ekran (görünen kart sayısı kadar) KAYARAK geçer.
// Kaydırma CSS transform + transition ile yapılır; adım = kart genişliği + 13px boşluk (ekrandan ölçülür).
const track = ref(null)
const pos = ref(0)       // en soldaki kartın sırası
const offset = ref(0)    // px cinsinden kayma
const measure = () => {
  const el = track.value
  const item = el?.querySelector('.carousel__item')
  if (!item) return { step: 0, group: 1, count: 0 }
  const step = item.offsetWidth + 13
  // gerçek sitede her kayma bir grup kadar: 5'li raflarda 5, parfüm rafında 3
  const group = props.banner ? 3 : props.perView
  return { step, group, count: el.children.length, visible: Math.max(1, Math.floor((el.parentElement.clientWidth + 13) / step)) }
}
const apply = () => { offset.value = pos.value * measure().step }
const scroll = (dir) => {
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
let timer = null
const hovering = ref(false)
const startAuto = () => {
  clearInterval(timer)
  if (props.autoplay > 0) timer = setInterval(() => { if (!document.hidden && !(props.pauseOnHover && hovering.value)) scroll(1) }, props.autoplay)
}
// Elle oka basınca sayaç baştan başlar (gerçek sitede de basınca hemen tekrar kaymaz)
const manual = (dir) => { scroll(dir); startAuto() }
// Dokunmatik: parmakla sağa/sola kaydırma
let touchX = null
const onTouchStart = (e) => { touchX = e.touches[0].clientX }
const onTouchEnd = (e) => {
  if (touchX === null) return
  const dx = e.changedTouches[0].clientX - touchX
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
    <RouterLink v-if="banner" :to="banner.to" class="carousel__banner"><img :src="banner.image" :alt="title" loading="lazy" /></RouterLink>
    <div class="carousel__wrap" @mouseenter="hovering = true" @mouseleave="hovering = false">
      <button class="carousel__arrow carousel__arrow--left" aria-label="Geri" @click="manual(-1)">
        <BaseIcon name="chevron-left" :size="22" />
      </button>

      <div class="carousel__viewport" @touchstart.passive="onTouchStart" @touchend="onTouchEnd">
      <div ref="track" class="carousel__track" :style="{ transform: `translateX(-${offset}px)`, transitionDuration: speed + 'ms' }">
        <div v-for="p in products" :key="p.id" class="carousel__item">
          <ProductCard :product="p" :button-icon="buttonIcon" @add-to-cart="$emit('add-to-cart', $event)" />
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
.carousel__banner img { width: 100%; height: 100%; object-fit: cover; }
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
