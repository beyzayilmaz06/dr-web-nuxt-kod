<script setup lang="ts">
// LAYOUT "checkout": Sepet, ödeme ve sipariş onayı. Sade header, menü yok.
// Ödeme sayfasında header'ın ortasında adım göstergesi (Adres → Kargo → Ödeme) çıkar.
// Hangi adımda olunduğunu sayfa useState('checkout-step') ile paylaşır (layout ve sayfa aynı değeri okur).
import { computed } from 'vue'
import type { CheckoutStep } from '#types'
import LightHeader from '~/components/organisms/LightHeader.vue'
import AppFooter from '~/components/organisms/AppFooter.vue'
import CheckoutSteps from '~/components/molecules/CheckoutSteps.vue'
import { useSiteStore } from '~/stores/site'
import { useAuthStore } from '~/stores/auth'
import { useSiteSearch } from '~/composables/useSiteSearch'

const site = useSiteStore()
const auth = useAuthStore()
const route = useRoute()
const search = useSiteSearch()

const steps: { id: CheckoutStep; label: string }[] = [
  { id: 'address', label: 'Adres' },
  { id: 'shipping', label: 'Kargo' },
  { id: 'payment', label: 'Ödeme' }
]
const step = useState<CheckoutStep>('checkout-step', () => 'address')
const inCheckout = computed(() => route.path === '/odeme')
// Geri adımlara tıklanabilir (ileri adımlara sayfa izin verir)
const order: CheckoutStep[] = ['address', 'shipping', 'payment']
const goBack = (s: CheckoutStep) => { if (order.indexOf(s) < order.indexOf(step.value)) step.value = s }
</script>

<template>
  <div class="co-layout">
    <LightHeader
      :search="!inCheckout" :user-name="auth.firstName"
      :suggestions="search.suggestions.value" :query="search.query.value"
      @search="search.onSearch" @suggest="search.onSuggest" @pick="search.onPick"
    >
      <CheckoutSteps :steps="steps" :current="step" @go="goBack" />
    </LightHeader>
    <main id="icerik" class="co-layout__main">
      <slot />
    </main>
    <AppFooter hide-apps :columns="site.footer.columns" :contact="site.footer.contact" :social="site.footer.social" />
  </div>
</template>

<style scoped>
.co-layout { min-height: 100vh; display: flex; flex-direction: column; background: #fff; }
.co-layout__main { flex: 1; width: 100%; }
</style>
