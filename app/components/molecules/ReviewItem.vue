<script setup lang="ts">
// Molekül: Tek ürün yorumu (yıldız, başlık, yazı, yazan, tarih). deletable ise "Sil" butonu çıkar (Yorumlarım sayfası).
import BaseRating from '~/components/atoms/BaseRating.vue'
import { formatDate } from '~/utils/format'
import type { Review } from '#types'

withDefaults(defineProps<{ review: Review; deletable?: boolean; showProduct?: boolean }>(), { deletable: false, showProduct: false })
defineEmits<{ delete: [id: string] }>()
</script>

<template>
  <article class="review">
    <header class="review__head">
      <BaseRating :value="review.rating" :size="14" />
      <strong class="review__title">{{ review.title }}</strong>
    </header>
    <p v-if="showProduct && review.productTitle" class="review__product">
      <RouterLink :to="`/urun/${review.productId}`">{{ review.productTitle }}</RouterLink>
    </p>
    <p class="review__text">{{ review.text }}</p>
    <footer class="review__foot">
      <span>{{ review.author }} · {{ formatDate(review.createdAt) }}</span>
      <button v-if="deletable" type="button" class="review__del" @click="$emit('delete', review.id)">Sil</button>
    </footer>
  </article>
</template>

<style scoped>
.review { padding: 16px 0; border-bottom: 1px solid var(--color-border); }
.review__head { display: flex; align-items: center; gap: 10px; }
.review__title { font-size: 14px; color: var(--color-text); }
.review__product { margin: 6px 0 0; font-size: 13px; }
.review__product a { color: var(--color-primary); font-weight: 600; }
.review__text { margin: 8px 0; font-size: 14px; line-height: 1.6; color: #333; }
.review__foot { display: flex; justify-content: space-between; font-size: 12px; color: var(--color-muted); }
.review__del { padding: 0; border: none; background: none; color: var(--color-accent); font-family: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
</style>
