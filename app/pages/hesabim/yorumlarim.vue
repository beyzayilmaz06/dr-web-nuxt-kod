<script setup lang="ts">
// SAYFA: Yorumlarım (/hesabim/yorumlarim). Kullanıcının ürünlere yazdığı yorumlar (Firestore "reviews", uid alanı).
import { ref, onMounted } from 'vue'
import ReviewItem from '~/components/molecules/ReviewItem.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import { useAccountStore } from '~/stores/account'
import { useToast } from '~/composables/useToast'

useSeoMeta({ title: 'Yorumlarım' })

const account = useAccountStore()
const toast = useToast()
const loading = ref(true)
const error = ref('')
onMounted(async () => {
  try { await account.loadMyReviews() } catch { error.value = 'Yorumlar yüklenemedi.' } finally { loading.value = false }
})
async function remove (id: string) {
  try { await account.deleteReview(id); toast.info('Yorum silindi.') } catch { toast.error('Yorum silinemedi.') }
}
</script>

<template>
  <div class="my-reviews">
    <h1>Yorumlarım</h1>
    <div v-if="loading" class="my-reviews__state"><BaseSpinner /> Yükleniyor...</div>
    <BaseAlert v-else-if="error" type="error">{{ error }}</BaseAlert>
    <p v-else-if="!account.reviews.length" class="my-reviews__empty">Henüz yorum yazmadınız. Aldığınız ürünlerin sayfasından değerlendirme yazabilirsiniz.</p>
    <div v-else class="my-reviews__list">
      <ReviewItem v-for="r in account.reviews" :key="r.id" :review="r" deletable show-product @delete="remove" />
    </div>
  </div>
</template>

<style scoped>
.my-reviews h1 { margin: 0 0 16px; font-size: 22px; color: var(--color-text); }
.my-reviews__state { display: flex; gap: 10px; padding: 30px 0; color: #5e6a75; }
.my-reviews__empty { padding: 30px; border-radius: 12px; background: #f3f6fa; color: #5e6a75; text-align: center; }
.my-reviews__list { display: grid; gap: 14px; }
</style>
