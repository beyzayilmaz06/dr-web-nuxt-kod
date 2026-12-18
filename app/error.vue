<script setup lang="ts">
// Genel hata sayfası. Nuxt, yakalanmayan bir hata ya da createError({ statusCode: 404 }) olunca bunu gösterir.
// 404 için "Sayfa bulunamadı", diğer durumlarda "Bir şeyler ters gitti" metni çıkar.
import { computed } from 'vue'
import type { NuxtError } from '#app'
import BaseLogo from '~/components/atoms/BaseLogo.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)

useSeoMeta({ title: () => (notFound.value ? 'Sayfa Bulunamadı' : 'Hata'), robots: 'noindex' })

const goHome = () => clearError({ redirect: '/' })
</script>

<template>
  <main class="err">
    <BaseLogo />
    <p class="err__code">{{ error.statusCode }}</p>
    <h1>{{ notFound ? 'Aradığınız sayfa bulunamadı' : 'Bir şeyler ters gitti' }}</h1>
    <p class="err__text">
      {{ notFound
        ? 'Sayfa taşınmış ya da hiç var olmamış olabilir. Ana sayfadan devam edebilir veya arama yapabilirsiniz.'
        : 'Beklenmeyen bir hata oluştu. Biraz sonra tekrar deneyin. API sunucusu (port 3001) çalışıyor mu?' }}
    </p>
    <p v-if="!notFound && error.message" class="err__detail">{{ error.message }}</p>
    <div class="err__actions">
      <BaseButton @click="goHome">Ana Sayfaya Dön</BaseButton>
      <NuxtLink to="/yardim" class="err__link">Yardım</NuxtLink>
    </div>
  </main>
</template>

<style scoped>
.err { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px; text-align: center; }
.err__code { margin: 10px 0 0; font-size: 96px; font-weight: 800; line-height: 1; color: var(--color-primary); }
.err h1 { margin: 0; font-size: 26px; color: var(--color-text); }
.err__text { max-width: 480px; margin: 0; color: #5e6a75; }
.err__detail { font-size: 12px; color: #9aa4ae; }
.err__actions { display: flex; align-items: center; gap: 18px; margin-top: 10px; }
.err__link { color: var(--color-primary); font-weight: 600; }
</style>
