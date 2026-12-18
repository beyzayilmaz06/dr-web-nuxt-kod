<script setup lang="ts">
// SAYFA: Ödeme (/odeme). Render: CSR. Çok adımlı: 1) Adres  2) Kargo  3) Ödeme.
// Middleware: auth (giriş şart) + cart-not-empty (sepette seçili ürün şart).
// Layout: checkout — üstteki adım göstergesi useState('checkout-step') ile bu sayfayla aynı değeri okur.
// Tutarlar Express API'de hesaplanır (POST /api/orders/quote); kart bilgisi SAKLANMAZ, sadece doğrulanır.
import { ref, computed, watch, onMounted } from 'vue'
import type { CheckoutStep, OrderQuote, PaymentMethod, ShippingOption } from '#types'
import AddressCard from '~/components/molecules/AddressCard.vue'
import FormField from '~/components/molecules/FormField.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseRadio from '~/components/atoms/BaseRadio.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import CheckoutSummary from '~/components/organisms/CheckoutSummary.vue'
import { useCartStore } from '~/stores/cart'
import { useAccountStore } from '~/stores/account'
import { useCatalogStore } from '~/stores/catalog'
import { useUiStore } from '~/stores/ui'
import { rules, useFormValidation } from '~/composables/useFormValidation'
import { formatPrice } from '~/utils/format'

definePageMeta({ layout: 'checkout', middleware: ['auth', 'cart-not-empty'] })
useSeoMeta({ title: 'Ödeme', robots: 'noindex' })

const cart = useCartStore()
const account = useAccountStore()
const catalog = useCatalogStore()
const ui = useUiStore()

const step = useState<CheckoutStep>('checkout-step', () => 'address')
step.value = 'address'

const loading = ref(true)
const loadError = ref('')
const shippingOptions = ref<ShippingOption[]>([])
onMounted(async () => {
  try {
    const [, options] = await Promise.all([account.loadAddresses(), catalog.fetchShippingOptions()])
    shippingOptions.value = options
    shippingId.value = options[0]?.id ?? 'standard'
  } catch {
    loadError.value = 'Adresler veya kargo seçenekleri yüklenemedi.'
  } finally {
    loading.value = false
  }
})

// ---- 1) Adres ----
const addressId = ref('')
watch(() => account.addresses, (list) => {
  // Yeni adres eklenince ya da ilk yüklemede varsayılan adresi seç
  if (!list.find((a) => a.id === addressId.value)) addressId.value = (list.find((a) => a.isDefault) ?? list[0])?.id ?? ''
}, { immediate: true, deep: true })
const address = computed(() => account.addresses.find((a) => a.id === addressId.value) ?? null)

// ---- 2) Kargo ----
const shippingId = ref<ShippingOption['id']>('standard')
const shipping = computed(() => shippingOptions.value.find((o) => o.id === shippingId.value) ?? null)

// Tutar: kargo seçimi değiştikçe sunucudan tekrar hesaplanır
const quote = ref<OrderQuote | null>(null)
const quoting = ref(false)
async function refreshQuote () {
  quoting.value = true
  try { quote.value = await cart.quote(shippingId.value) } catch { quote.value = null } finally { quoting.value = false }
}
watch(shippingId, refreshQuote, { immediate: true })

// ---- 3) Ödeme ----
const method = ref<PaymentMethod>('card')
const card = useFormValidation(
  { holder: '', number: '', expiry: '', cvc: '' },
  {
    holder: [rules.required('Kart üzerindeki isim zorunludur.'), rules.name()],
    number: [rules.required('Kart numarası zorunludur.'), rules.cardNumber()],
    expiry: [rules.required('Son kullanma tarihi zorunludur.'), rules.expiry()],
    cvc: [rules.required('CVC zorunludur.'), rules.cvc()]
  }
)
// Kart numarasını 4'lü gruplar halinde yaz, son kullanma tarihine "/" ekle
watch(() => card.values.number, (v) => {
  const formatted = v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
  if (formatted !== v) card.values.number = formatted
})
watch(() => card.values.expiry, (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4)
  const formatted = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
  if (formatted !== v) card.values.expiry = formatted
})
const agreed = ref(false)
const agreeError = ref('')
const placing = ref(false)
const orderError = ref('')

// ---- Adımlar arası geçiş ----
function next () {
  if (step.value === 'address') {
    if (!address.value) { orderError.value = 'Devam etmek için bir teslimat adresi seçin veya ekleyin.'; return }
    orderError.value = ''
    step.value = 'shipping'
  } else if (step.value === 'shipping') {
    step.value = 'payment'
  } else {
    void placeOrder()
  }
}

async function placeOrder () {
  agreeError.value = agreed.value ? '' : 'Mesafeli satış sözleşmesini onaylamanız gerekir.'
  const cardOk = method.value !== 'card' || card.validate()
  if (!cardOk || !agreed.value || !address.value || !shipping.value) return
  placing.value = true
  orderError.value = ''
  try {
    const cardLast4 = method.value === 'card' ? card.values.number.replace(/\s/g, '').slice(-4) : undefined
    const order = await account.placeOrder(address.value, shipping.value, { method: method.value, cardLast4 })
    card.reset()
    step.value = 'address'
    await navigateTo(`/siparis-onay/${order.id}`)
  } catch (err) {
    orderError.value = err instanceof Error ? err.message : 'Sipariş oluşturulamadı.'
  } finally {
    placing.value = false
  }
}

const buttonText = computed(() => ({ address: 'Kargo Seçimine Geç', shipping: 'Ödemeye Geç', payment: 'Siparişi Onayla' })[step.value])
const methods: { id: PaymentMethod; label: string }[] = [
  { id: 'card', label: 'Kredi / Banka Kartı' },
  { id: 'transfer', label: 'Havale / EFT' },
  { id: 'door', label: 'Kapıda Ödeme' }
]
</script>

<template>
  <div class="container checkout">
    <div v-if="loading" class="checkout__loading"><BaseSpinner /> Yükleniyor...</div>
    <BaseAlert v-else-if="loadError" type="error">{{ loadError }}</BaseAlert>

    <div v-else class="checkout__grid">
      <section>
        <BaseAlert v-if="orderError" type="error" class="checkout__error">{{ orderError }}</BaseAlert>

        <!-- 1) ADRES -->
        <div v-if="step === 'address'" class="checkout__step">
          <div class="checkout__head">
            <h1>Teslimat Adresi</h1>
            <BaseButton variant="outline" size="sm" @click="ui.openAddress()">+ Yeni Adres Ekle</BaseButton>
          </div>
          <p v-if="!account.addresses.length" class="checkout__empty">Kayıtlı adresiniz yok. Devam etmek için bir adres ekleyin.</p>
          <div class="checkout__addresses">
            <AddressCard
              v-for="a in account.addresses" :key="a.id" :address="a" selectable :selected="a.id === addressId"
              @select="addressId = $event" @edit="ui.openAddress($event)" @remove="account.deleteAddress($event.id)"
            />
          </div>
        </div>

        <!-- 2) KARGO -->
        <div v-else-if="step === 'shipping'" class="checkout__step">
          <h1>Kargo Seçimi</h1>
          <div class="checkout__options">
            <label v-for="o in shippingOptions" :key="o.id" class="option" :class="{ 'is-active': o.id === shippingId }">
              <BaseRadio name="shipping" :value="o.id" :checked="o.id === shippingId" @select="shippingId = $event as ShippingOption['id']">
                <strong>{{ o.title }}</strong> <small>({{ o.days }})</small>
                <span class="option__desc">{{ o.description }}</span>
              </BaseRadio>
              <span class="option__price">{{ o.price === 0 ? 'Ücretsiz' : formatPrice(o.price) }}</span>
            </label>
          </div>
          <p class="checkout__note">Teslimat adresi: <b>{{ address?.title }}</b> — {{ address?.district }} / {{ address?.city }}</p>
        </div>

        <!-- 3) ÖDEME -->
        <div v-else class="checkout__step">
          <h1>Ödeme</h1>
          <div class="checkout__methods" role="radiogroup" aria-label="Ödeme yöntemi">
            <BaseRadio v-for="m in methods" :key="m.id" name="method" :value="m.id" :checked="method === m.id" @select="method = $event as PaymentMethod">{{ m.label }}</BaseRadio>
          </div>

          <form v-if="method === 'card'" class="card-form" novalidate @submit.prevent="next">
            <BaseAlert type="info">Demo ödeme: gerçek para çekilmez, kart bilgisi kaydedilmez. Deneme için 4242 4242 4242 4242 kullanabilirsiniz.</BaseAlert>
            <FormField id="card-holder" label="Kart Üzerindeki İsim" :error="card.errors.holder" required>
              <BaseInput id="card-holder" v-model="card.values.holder" autocomplete="cc-name" :invalid="!!card.errors.holder" @blur="card.touch('holder')" />
            </FormField>
            <FormField id="card-number" label="Kart Numarası" :error="card.errors.number" required>
              <BaseInput id="card-number" v-model="card.values.number" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000" :maxlength="19" :invalid="!!card.errors.number" @blur="card.touch('number')" />
            </FormField>
            <div class="card-form__row">
              <FormField id="card-expiry" label="Son Kullanma (AA/YY)" :error="card.errors.expiry" required>
                <BaseInput id="card-expiry" v-model="card.values.expiry" inputmode="numeric" autocomplete="cc-exp" placeholder="AA/YY" :maxlength="5" :invalid="!!card.errors.expiry" @blur="card.touch('expiry')" />
              </FormField>
              <FormField id="card-cvc" label="CVC" :error="card.errors.cvc" required>
                <BaseInput id="card-cvc" v-model="card.values.cvc" inputmode="numeric" autocomplete="cc-csc" placeholder="000" :maxlength="3" :invalid="!!card.errors.cvc" @blur="card.touch('cvc')" />
              </FormField>
            </div>
          </form>
          <BaseAlert v-else-if="method === 'transfer'" type="info">Sipariş sonrası IBAN bilgileri e-postanıza gönderilir (demo).</BaseAlert>
          <BaseAlert v-else type="info">Ödemeyi teslimatta kuryeye yapabilirsiniz (demo).</BaseAlert>

          <div class="checkout__agree">
            <BaseCheckbox :checked="agreed" @change="agreed = $event; agreeError = ''">
              <NuxtLink to="/sayfa/kullanim-kosullari" target="_blank">Mesafeli satış sözleşmesini</NuxtLink> okudum, onaylıyorum.
            </BaseCheckbox>
            <p v-if="agreeError" class="checkout__agree-error" role="alert">{{ agreeError }}</p>
          </div>
        </div>
      </section>

      <CheckoutSummary
        :items="cart.selectedItems" show-items
        :subtotal="quote?.subtotal ?? cart.subtotal" :discount="quote?.discount ?? cart.discount"
        :shipping="quote?.shippingPrice ?? cart.shipping" :total="quote?.total ?? cart.total"
        :button-text="buttonText" :loading="placing || quoting" @submit="next"
      />
    </div>
  </div>
</template>

<style scoped>
.checkout { padding: 24px 8px 60px; }
.checkout__loading { display: flex; justify-content: center; align-items: center; gap: 10px; padding: 80px 0; color: #5e6a75; }
.checkout__grid { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 30px; align-items: start; }
.checkout__step h1 { margin: 0 0 16px; font-size: 22px; color: var(--color-text); }
.checkout__head { display: flex; justify-content: space-between; align-items: center; }
.checkout__error { margin-bottom: 16px; }
.checkout__empty { padding: 20px; border-radius: 8px; background: #f3f6fa; color: #5e6a75; }
.checkout__addresses { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
.checkout__options { display: grid; gap: 12px; }
.option { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 16px; border: 1px solid #e6eaef; border-radius: 10px; cursor: pointer; }
.option.is-active { border-color: var(--color-primary); background: #f5f8fd; }
.option__desc { display: block; margin-top: 4px; font-size: 13px; color: #5e6a75; }
.option__price { font-weight: 700; white-space: nowrap; }
.checkout__note { margin-top: 16px; font-size: 13px; color: #5e6a75; }
.checkout__methods { display: flex; flex-wrap: wrap; gap: 20px; margin-bottom: 18px; }
.card-form { display: grid; gap: 14px; max-width: 520px; }
.card-form__row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.checkout__agree { margin-top: 20px; }
.checkout__agree a { color: var(--color-primary); text-decoration: underline; }
.checkout__agree-error { margin: 0; font-size: 13px; color: var(--color-red, #e20714); }
@media (max-width: 1024px) { .checkout__grid { grid-template-columns: 1fr; } }
@media (max-width: 600px) { .card-form__row { grid-template-columns: 1fr; } }
</style>
