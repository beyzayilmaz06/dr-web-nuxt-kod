<script setup lang="ts">
// Uygulamanın kökü. NuxtLayout sayfanın seçtiği layout'u (default, auth, checkout, account),
// NuxtPage ise adrese göre pages/ klasöründeki sayfayı gösterir (dosya tabanlı routing).
// Her sayfada ortak olan site verisi (menü, footer) burada bir kez çekilir.
import { watch, onMounted } from 'vue'
import GlobalOverlays from '~/components/organisms/GlobalOverlays.vue'
import { useSiteStore } from '~/stores/site'
import { useCounterStore } from '~/stores/counter'

const site = useSiteStore()
const counter = useCounterStore()
const route = useRoute()

// SSR'da sunucuda çekilir, Pinia state'i HTML'e gömülür; tarayıcı tekrar istemez.
const { data } = await useAsyncData('site', () => site.load())
// Önceden üretilen (prerender) sayfalarda Nuxt bu veriyi sayfalar arasında paylaşır ve
// fonksiyonu tekrar çalıştırmayabilir; o durumda gelen veriyi store'a biz koyarız.
if (!site.data && data.value) site.data = data.value

// Counter store örneği: gezilen sayfa sayısı (Hesabım sayfasında gösterilir)
onMounted(() => counter.increment())
watch(() => route.path, () => counter.increment())
</script>

<template>
  <NuxtLoadingIndicator color="#084793" :height="3" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <GlobalOverlays />
</template>
