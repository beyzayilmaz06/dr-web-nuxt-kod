<script setup lang="ts">
// Organizma: Ürün detayındaki "Değerlendirmeler" bölümü.
// Solda puan özeti (ortalama + 5→1 yıldız dağılımı), sağda yorum formu ve yorum listesi.
// Örnek yorumlar Express API'den, üyelerin yazdıkları Firestore "reviews" koleksiyonundan gelir;
// ikisini sayfa birleştirip "reviews" prop'u ile verir. Form gönderimi emit ile sayfaya gider.
import { ref, computed } from 'vue'
import type { Review, ReviewSummary } from '#types'
import BaseRating from '~/components/atoms/BaseRating.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseTextarea from '~/components/atoms/BaseTextarea.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import FormField from '~/components/molecules/FormField.vue'
import ReviewItem from '~/components/molecules/ReviewItem.vue'
import { rules, useFormValidation } from '~/composables/useFormValidation'

const props = withDefaults(defineProps<{
  summary: ReviewSummary
  reviews: Review[]
  loggedIn: boolean
  submitting?: boolean
}>(), { submitting: false })
const emit = defineEmits<{ submit: [input: { rating: number; title: string; text: string }]; login: [] }>()

// Listede önce 5 yorum, "Daha fazla" ile 5'er artar
const shown = ref(5)
const visible = computed(() => props.reviews.slice(0, shown.value))

// Yorum formu (yıldız seçimi ayrıca kontrol edilir)
const formOpen = ref(false)
const rating = ref(0)
const ratingError = ref('')
const form = useFormValidation(
  { title: '', text: '' },
  {
    title: [rules.required('Başlık yazın.'), rules.maxLength(80)],
    text: [rules.required('Yorumunuzu yazın.'), rules.minLength(10, 'Yorum en az 10 karakter olmalı.'), rules.maxLength(1000)]
  }
)
function openForm () {
  if (!props.loggedIn) { emit('login'); return }
  formOpen.value = true
}
function send () {
  ratingError.value = rating.value ? '' : 'Puan vermek için yıldızlara tıklayın.'
  const ok = form.validate()
  if (!ok || !rating.value) return
  emit('submit', { rating: rating.value, title: form.values.title.trim(), text: form.values.text.trim() })
  form.reset()
  rating.value = 0
  formOpen.value = false
}
const percent = (n: number) => (props.summary.count ? Math.round((n / props.summary.count) * 100) : 0)
</script>

<template>
  <section class="reviews" aria-labelledby="reviews-title">
    <h2 id="reviews-title" class="reviews__title">Değerlendirmeler <small>({{ summary.count }})</small></h2>
    <div class="reviews__grid">
      <div class="reviews__summary">
        <strong class="reviews__avg">{{ summary.average.toFixed(1) }}</strong>
        <BaseRating :value="summary.average" :size="20" />
        <p>{{ summary.count }} değerlendirme</p>
        <ul class="reviews__dist">
          <li v-for="(n, i) in summary.distribution" :key="i">
            <span>{{ 5 - i }} ★</span>
            <span class="reviews__bar"><span :style="{ width: percent(n) + '%' }"></span></span>
            <span>{{ n }}</span>
          </li>
        </ul>
        <BaseButton variant="outline" block @click="openForm">Değerlendirme Yaz</BaseButton>
      </div>

      <div class="reviews__list">
        <form v-if="formOpen" class="reviews__form" novalidate @submit.prevent="send">
          <div class="reviews__stars">
            <span>Puanınız:</span>
            <BaseRating :value="rating" :size="26" interactive @change="rating = $event; ratingError = ''" />
          </div>
          <p v-if="ratingError" class="reviews__error" role="alert">{{ ratingError }}</p>
          <FormField id="rv-title" label="Başlık" :error="form.errors.title" required>
            <BaseInput id="rv-title" v-model="form.values.title" :invalid="!!form.errors.title" @blur="form.touch('title')" />
          </FormField>
          <FormField id="rv-text" label="Yorumunuz" :error="form.errors.text" required>
            <BaseTextarea id="rv-text" v-model="form.values.text" :rows="4" :invalid="!!form.errors.text" @blur="form.touch('text')" />
          </FormField>
          <div class="reviews__actions">
            <BaseButton variant="ghost" @click="formOpen = false">Vazgeç</BaseButton>
            <BaseButton type="submit" :loading="submitting">Gönder</BaseButton>
          </div>
        </form>

        <p v-if="!reviews.length" class="reviews__empty">Bu ürün için henüz değerlendirme yok. İlk yorumu siz yazın.</p>
        <ReviewItem v-for="r in visible" :key="r.id" :review="r" />
        <BaseButton v-if="shown < reviews.length" variant="outline" @click="shown += 5">Daha Fazla Yorum Göster</BaseButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.reviews { margin: 40px 0; }
.reviews__title { margin: 0 0 20px; font-size: 22px; font-weight: 700; color: var(--color-text); }
.reviews__title small { font-size: 15px; font-weight: 400; color: #5e6a75; }
.reviews__grid { display: grid; grid-template-columns: 280px 1fr; gap: 30px; align-items: start; }
.reviews__summary { padding: 20px; border-radius: 12px; background: #f9f9fa; text-align: center; }
.reviews__avg { display: block; font-size: 44px; line-height: 1; color: var(--color-text); }
.reviews__summary p { margin: 6px 0 14px; font-size: 13px; color: #5e6a75; }
.reviews__dist { margin: 0 0 16px; padding: 0; list-style: none; display: grid; gap: 6px; font-size: 13px; }
.reviews__dist li { display: grid; grid-template-columns: 36px 1fr 30px; align-items: center; gap: 8px; }
.reviews__bar { height: 8px; border-radius: 4px; background: #e6eaef; overflow: hidden; }
.reviews__bar span { display: block; height: 100%; background: #ffc107; }
.reviews__list { display: grid; gap: 14px; }
.reviews__form { display: grid; gap: 12px; padding: 18px; border: 1px solid #e6eaef; border-radius: 12px; }
.reviews__stars { display: flex; align-items: center; gap: 10px; font-size: 14px; }
.reviews__error { margin: 0; font-size: 13px; color: var(--color-red, #e20714); }
.reviews__actions { display: flex; justify-content: flex-end; gap: 10px; }
.reviews__empty { margin: 0; padding: 20px; border-radius: 12px; background: #f9f9fa; color: #5e6a75; font-size: 14px; }
@media (max-width: 768px) { .reviews__grid { grid-template-columns: 1fr; } }
</style>
