<script setup lang="ts">
// Organizma: Ana banner slider. Birkaç saniyede bir kendiliğinden kayar, oklar ve noktalarla elle de geçilir.
// Telif kuralı gereği gerçek banner görselleri yok: renkli zemin + başlık (+ varsa ürünün kendi görselimiz).
import { ref, onMounted, onBeforeUnmount } from 'vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import type { RouteTarget } from '#types'

export interface Slide {
  id: number
  title: string
  subtitle?: string
  color: string
  to: RouteTarget
  productImage?: string
}

const props = withDefaults(defineProps<{ slides: Slide[]; interval?: number; height?: number; fade?: boolean; pauseOnHover?: boolean }>(), {
  interval: 5000, height: 291, fade: false, pauseOnHover: true
})

const current = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

const go = (i: number) => { current.value = (i + props.slides.length) % props.slides.length }
const next = () => go(current.value + 1)
const prev = () => go(current.value - 1)
const stop = () => clearInterval(timer)
const start = () => { stop(); timer = setInterval(next, props.interval) }
// Elle geçince sayaç baştan başlar
const manual = (fn: () => void) => { fn(); if (!props.pauseOnHover) start() }
const hideImg = (e: Event) => (e.target as HTMLElement).remove()

onMounted(start)
onBeforeUnmount(stop)
</script>

<template>
  <section class="slider" :class="{ 'slider--fade': fade }" :style="{ '--h': height + 'px' }" @mouseenter="pauseOnHover && stop()" @mouseleave="pauseOnHover && start()">
    <div class="slider__track" :style="fade ? null : { transform: `translateX(-${current * 100}%)` }">
      <RouterLink
        v-for="slide in slides"
        :key="slide.id"
        :to="slide.to || '/kampanyalar'"
        class="slider__slide"
        :class="{ 'is-active': fade && slides.indexOf(slide) === current }"
        :style="{ backgroundColor: slide.color || 'var(--color-primary)' }"
      >
        <div class="slider__text">
          <h2>{{ slide.title }}</h2>
          <p v-if="slide.subtitle">{{ slide.subtitle }}</p>
          <span class="slider__cta">Hemen İncele ›</span>
        </div>
        <img v-if="slide.productImage" class="slider__product" :src="slide.productImage" alt="" loading="lazy" @error="hideImg" />
      </RouterLink>
    </div>

    <button class="slider__arrow slider__arrow--left" aria-label="Önceki" @click="manual(prev)">
      <BaseIcon name="chevron-left" :size="28" />
    </button>
    <button class="slider__arrow slider__arrow--right" aria-label="Sonraki" @click="manual(next)">
      <BaseIcon name="chevron-right" :size="28" />
    </button>

    <span class="slider__counter">{{ current + 1 }} / {{ slides.length }}</span>

    <div class="slider__dots">
      <button
        v-for="(slide, i) in slides"
        :key="slide.id"
        class="slider__dot"
        :class="{ 'slider__dot--active': i === current }"
        :aria-label="`${i + 1}. slayt`"
        @click="manual(() => go(i))"
      />
    </div>
  </section>
</template>

<style scoped>
.slider { position: relative; overflow: hidden; border-radius: 6px; height: var(--h, 291px); }
.slider__track { display: flex; transition: transform 0.5s ease; }
.slider__slide {
  flex: 0 0 100%;
  height: var(--h, 291px);
  position: relative;
  display: flex; align-items: center;
  padding: 0 60px;
  background-size: cover; background-position: center;
  color: #fff;
}
/* Solarak geçiş: slaytlar üst üste, sadece etkin olan görünür */
.slider--fade .slider__track { position: relative; height: var(--h, 291px); }
.slider--fade .slider__slide { position: absolute; inset: 0; opacity: 0; visibility: hidden; transition: opacity .3s ease, visibility 0s .3s; }
.slider--fade .slider__slide.is-active { opacity: 1; visibility: visible; z-index: 1; transition: opacity .3s ease; }
.slider__banner { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.slider__text { position: relative; z-index: 1; max-width: 480px; }
.slider__product {
  position: absolute; right: 70px; top: 50%; transform: translateY(-50%);
  max-height: 80%; max-width: 38%; object-fit: contain;
  border-radius: 8px; background: #fff; padding: 14px; box-shadow: 0 10px 30px rgba(0, 0, 0, .25);
}
.slider__text h2 { font-size: 34px; margin: 0 0 10px; line-height: 1.1; }
.slider__text p { font-size: var(--font-size-lg); margin: 0 0 20px; }

.slider__arrow {
  position: absolute; top: 50%; transform: translateY(-50%);
  width: 36px; height: 36px; border: none; border-radius: 50%;
  background: rgba(255, 255, 255, 0.85); color: var(--color-dark);
  display: flex; align-items: center; justify-content: center;
}
.slider__arrow--left { left: 16px; }
.slider__arrow--right { right: 16px; }

.slider__counter {
  position: absolute; top: 12px; right: 12px;
  padding: 2px 8px; border-radius: 4px;
  background: rgba(0, 0, 0, 0.45); color: #fff;
  font-size: 12px; font-weight: 600;
}
.slider__dots { position: absolute; bottom: 16px; left: 0; right: 0; display: flex; justify-content: center; gap: 8px; }
.slider__dot { width: 10px; height: 10px; padding: 0; border: none; border-radius: 5px; background: rgba(255, 255, 255, 0.5); transition: width 0.3s; }
.slider__dot--active { width: 28px; background: #fff; }

@media (max-width: 768px) {
  .slider, .slider__slide { height: 180px; }
  .slider__slide { padding: 0 24px; }
  .slider__text h2 { font-size: 24px; }
  .slider__text p { font-size: var(--font-size-sm); }
  .slider__arrow { display: none; }
}
</style>
