<script setup>
// Sayfa: Sepetim (/sepetim) — gerçek dr.com.tr sepet sayfasının düzeni (checkout.css ölçüleri).
// Üstte "Süper Fırsatlar" kayan ürün şeridi, Sepetim / Favorilerim sekmeleri, kademeli kargo çubuğu,
// seçim kutuları, ürün satırları ve sağda yapışkan Sipariş Özeti.
// "Devam Et" siparişi kendi API'mize gönderir (POST /api/orders), ödeme alınmaz (okul ödevi).
// Bu sayfa kişiye özel olduğu için SSR yapılmaz (nuxt.config.ts > routeRules: ssr false).
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { definePageMeta, useAsyncData } from '#imports'
import { useCartStore, SHIPPING_TIERS, shippingFor } from '@/stores/cart'
import { useFavoritesStore } from '@/stores/favorites'
import { useCatalogStore } from '@/stores/catalog'
import ProductImage from '@/components/atoms/ProductImage.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import { formatPrice } from '@/utils/format'

// light: layout bu sayfada sade header gösterir (gerçek sitedeki gibi)
definePageMeta({ light: true })

const cart = useCartStore()
const fav = useFavoritesStore()
const catalog = useCatalogStore()
const tab = ref('cart') // 'cart' | 'fav'

/* ---------- Süper Fırsatlar şeridi ---------- */
// İndirimli ürünlerden 20 tanesi: GET /api/products?discounted=1&limit=20
await useAsyncData('deals', () => catalog.fetchDeals())
const deals = computed(() => catalog.deals)
const dealsTrack = ref(null)
const scrollDeals = (dir) => {
  const el = dealsTrack.value
  if (!el) return
  const step = 333 * 3
  const max = el.scrollWidth - el.clientWidth
  // Sonda/başta ise başa/sona sar (döngü)
  if (dir > 0 && el.scrollLeft >= max - 2) el.scrollTo({ left: 0, behavior: 'smooth' })
  else if (dir < 0 && el.scrollLeft <= 2) el.scrollTo({ left: max, behavior: 'smooth' })
  else el.scrollBy({ left: dir * step, behavior: 'smooth' })
}
const inCart = (id) => cart.items.some((i) => i.product.id === id)

/* ---------- Kargo çubuğu ---------- */
const LIMIT = SHIPPING_TIERS[SHIPPING_TIERS.length - 1].from // 1500
const tierPos = (from) => (from / LIMIT) * 100
const fill = computed(() => Math.min(100, (cart.subtotal / LIMIT) * 100))
const nextTier = computed(() => SHIPPING_TIERS.find((t) => t.from > cart.subtotal))
const tierLabel = (t) => (t.fee ? `Kargo Ücreti ${formatPrice(t.fee)}` : 'Kargo Bedava')
const amountLabel = (v) => v.toLocaleString('tr-TR') + ' TL'

/* ---------- Ürün satırları ---------- */
const days = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']
const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
const shipDate = (() => {
  const d = new Date(); d.setDate(d.getDate() + 2)
  return `${d.getDate()} ${months[d.getMonth()]} ${days[d.getDay()]}`
})()
const pct = (p) => Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100)

/* ---------- Sipariş özeti ---------- */
const discountOpen = ref(true)
// İndirimleri yayınevi/markaya göre grupla (gerçek sitede "İthaki - ... Sepette %37 İndirim")
const discountLines = computed(() => {
  const map = new Map()
  cart.selectedItems.forEach(({ product: p, qty }) => {
    if (!p.oldPrice || p.oldPrice <= p.price) return
    const name = p.publisher || p.brand || 'D&R'
    const key = name + '|' + pct(p)
    const cur = map.get(key) || { name, pct: pct(p), amount: 0 }
    cur.amount += (p.oldPrice - p.price) * qty
    map.set(key, cur)
  })
  return [...map.values()]
})

/* ---------- Onay penceresi (tarayıcı confirm yerine sayfa içi) ---------- */
const confirmBox = ref(null) // { text, action }
const askClear = () => {
  if (!cart.selectedItems.length) return
  confirmBox.value = {
    text: cart.allSelected ? 'Sepetinizdeki tüm ürünler silinecek. Emin misiniz?' : 'Seçili ürünler sepetten silinecek. Emin misiniz?',
    action: () => cart.removeSelected()
  }
}
const askRemove = (p) => { confirmBox.value = { text: `"${p.title}" sepetten silinsin mi?`, action: () => cart.remove(p.id) } }
const runConfirm = () => { confirmBox.value.action(); confirmBox.value = null }
const onKey = (e) => { if (e.key === 'Escape') confirmBox.value = null }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

/* ---------- Sipariş (demo) ---------- */
const order = ref(null)
const ordering = ref(false)
const orderError = ref('')
const checkout = async () => {
  if (!cart.selectedItems.length || ordering.value) return
  ordering.value = true
  orderError.value = ''
  try { order.value = await cart.checkout() } // sepet store'u API'ye gönderir, üyenin geçmişine ekler
  catch { orderError.value = 'Sipariş oluşturulamadı, lütfen tekrar deneyin.' }
  finally { ordering.value = false }
}
</script>

<template>
  <div class="container basket">
    <!-- Sipariş tamamlandı (demo) -->
    <div v-if="order" class="basket__empty-state">
      <h3>Siparişiniz Alındı</h3>
      <p>Sipariş numaranız <b>{{ order.no }}</b> · Toplam {{ formatPrice(order.total) }}</p>
      <p class="basket__note">Bu bir okul ödevi örneğidir, gerçek ödeme veya sipariş oluşturulmaz.</p>
      <button class="basket__empty-state-btn basket__empty-state-btn--light" @click="order = null">Sepete Dön</button>
      <RouterLink to="/" class="basket__empty-state-btn">Alışverişe Devam Et</RouterLink>
    </div>

    <div v-else class="basket__grid">
      <!-- a: Süper Fırsatlar -->
      <section class="deals">
        <h2 class="deals__title">Süper Fırsatlar <span>({{ deals.length }} Ürün)</span></h2>
        <div class="deals__wrap">
          <button class="deals__nav deals__nav--prev" aria-label="Önceki" @click="scrollDeals(-1)"><BaseIcon name="chevron-left" :size="18" /></button>
          <div ref="dealsTrack" class="deals__track">
            <article v-for="p in deals" :key="p.id" class="deal">
              <RouterLink :to="`/urun/${p.id}`" class="deal__img"><ProductImage :product="p" :width="72" /></RouterLink>
              <div class="deal__info">
                <RouterLink :to="`/urun/${p.id}`" class="deal__name">{{ p.title }}</RouterLink>
                <span v-if="p.author" class="deal__author">{{ p.author }}</span>
                <div class="deal__bottom">
                  <div class="deal__prices">
                    <s>{{ formatPrice(p.oldPrice) }}</s>
                    <b>{{ formatPrice(p.price) }}</b>
                  </div>
                  <button class="deal__add" :aria-label="`${p.title} sepete ekle`" @click="cart.add(p)">
                    <BaseIcon name="cart-o" :size="20" />
                    <span v-if="inCart(p.id)" class="deal__check">✓</span>
                  </button>
                </div>
              </div>
            </article>
          </div>
          <button class="deals__nav deals__nav--next" aria-label="Sonraki" @click="scrollDeals(1)"><BaseIcon name="chevron-right" :size="18" /></button>
        </div>
      </section>

      <!-- b: sekmeler + liste -->
      <section class="basket__main">
        <div class="basket__head">
          <button class="basket__tab" :class="{ active: tab === 'cart' }" @click="tab = 'cart'"><span>Sepetim</span>({{ cart.count }})</button>
          <button class="basket__tab" :class="{ active: tab === 'fav' }" @click="tab = 'fav'"><span>Favorilerim</span>({{ fav.count }})</button>
        </div>

        <!-- SEPETİM -->
        <template v-if="tab === 'cart'">
          <div v-if="!cart.items.length" class="basket__empty-state">
            <h3>Alışveriş Sepetiniz Boş</h3>
            <p>Biraz gezinmeye ne dersiniz?</p>
            <RouterLink to="/" class="basket__empty-state-btn">Hemen Alışverişe Başla</RouterLink>
          </div>

          <template v-else>
            <!-- Kademeli kargo çubuğu -->
            <div class="cargo">
              <p class="cargo__msg">
                <span class="cargo__truck-emoji">🚚</span>
                <template v-if="!cart.selectedItems.length">Kargo ücretini görmek için ürün seçin.</template>
                <template v-else-if="nextTier"><strong>{{ formatPrice(nextTier.from - cart.subtotal) }}</strong> daha ekleyin, kargonuz <strong>{{ nextTier.fee ? formatPrice(nextTier.fee) + ' olsun.' : 'bedava olsun.' }}</strong></template>
                <template v-else><strong>Tebrikler!</strong> Kargonuz <strong>bedava.</strong></template>
              </p>
              <div class="cargo__bar">
                <div class="cargo__track">
                  <span class="cargo__bg" />
                  <span class="cargo__fill" :style="{ width: fill + '%' }" />
                  <span v-for="t in SHIPPING_TIERS" :key="t.from" class="cargo__point" :class="{ done: cart.selectedItems.length && cart.subtotal >= t.from }" :style="{ left: tierPos(t.from) + '%' }" />
                  <span class="cargo__truck" :style="{ left: fill + '%' }" aria-hidden="true">
                    <svg viewBox="0 0 30 20" width="30" height="20"><path fill="#208916" d="M1 3h17v11H1zM18 6h6l4 4v4H18z" /><circle cx="7" cy="16" r="2.6" fill="#414750" /><circle cx="23" cy="16" r="2.6" fill="#414750" /></svg>
                  </span>
                </div>
                <div class="cargo__labels">
                  <span v-for="t in SHIPPING_TIERS" :key="t.from" class="cargo__label" :style="{ left: tierPos(t.from) + '%' }">
                    <b>{{ amountLabel(t.from) }}</b>
                    <small :class="{ free: !t.fee, active: cart.selectedItems.length && shippingFor(cart.subtotal) === t.fee }">{{ tierLabel(t) }}</small>
                  </span>
                </div>
              </div>
            </div>

            <!-- Tümünü seç + Sepeti Boşalt -->
            <div class="all-check">
              <label class="chk">
                <input type="checkbox" :checked="cart.allSelected" @change="cart.selectAll($event.target.checked)" />
                <span class="chk__box" />
                <span>Tümünü Seç ({{ cart.items.length }} Ürün)</span>
              </label>
              <button class="all-check__clear" :disabled="!cart.selectedItems.length" @click="askClear">
                <svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M9 3h6l1 2h4v2H4V5h4zm-3 6h12l-1 12H7z" /></svg>
                {{ cart.allSelected ? 'Sepeti Boşalt' : 'Seçilenleri Sil' }}
              </button>
            </div>

            <!-- Ürün satırları -->
            <article v-for="line in cart.items" :key="line.product.id" class="prd" :class="{ 'is-off': line.selected === false }">
              <label class="chk prd__check">
                <input type="checkbox" :checked="line.selected !== false" :aria-label="`${line.product.title} seç`" @change="cart.toggleSelect(line.product.id)" />
                <span class="chk__box" />
              </label>
              <button class="prd__fav" :aria-label="fav.has(line.product.id) ? 'Favorilerden çıkar' : 'Favorilere ekle'" @click="fav.toggle(line.product)">
                <BaseIcon :name="fav.has(line.product.id) ? 'heart' : 'heart-o'" :size="18" />
              </button>

              <div class="prd__left">
                <RouterLink :to="`/urun/${line.product.id}`" class="prd__img"><ProductImage :product="line.product" :width="52" /></RouterLink>
                <div class="counter">
                  <button :aria-label="line.qty === 1 ? 'Sil' : 'Azalt'" @click="line.qty === 1 ? askRemove(line.product) : cart.setQty(line.product.id, line.qty - 1)">
                    <svg v-if="line.qty === 1" viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M9 3h6l1 2h4v2H4V5h4zm-3 6h12l-1 12H7z" /></svg>
                    <template v-else>−</template>
                  </button>
                  <span>{{ line.qty }}</span>
                  <button aria-label="Artır" :disabled="line.qty >= 10" @click="cart.setQty(line.product.id, line.qty + 1)">+</button>
                </div>
              </div>

              <div class="prd__right">
                <div class="prd__info">
                  <RouterLink :to="`/urun/${line.product.id}`" class="prd__name">{{ line.product.title }}</RouterLink>
                  <span v-if="line.product.author" class="prd__author">{{ line.product.author }}</span>
                  <span class="prd__media">{{ line.product.format || line.product.publisher || line.product.brand || '-' }}</span>
                  <span class="prd__cargo">Tahmini <b>{{ shipDate }}</b> kargoda</span>
                </div>
                <div class="prd__price">
                  <template v-if="line.product.oldPrice && line.product.oldPrice > line.product.price">
                    <s>{{ formatPrice(line.product.oldPrice * line.qty) }}</s>
                    <span class="prd__disc-label">İndirimli Fiyat :</span>
                    <b class="prd__disc">{{ formatPrice(line.product.price * line.qty) }}</b>
                  </template>
                  <b v-else>{{ formatPrice(line.product.price * line.qty) }}</b>
                </div>
              </div>
            </article>
          </template>
        </template>

        <!-- FAVORİLERİM -->
        <template v-else>
          <div v-if="!fav.items.length" class="basket__empty-state">
            <h3>Favori Listeniz Boş</h3>
            <p>Beğendiğiniz ürünleri kalp simgesine tıklayarak buraya ekleyebilirsiniz.</p>
            <RouterLink to="/" class="basket__empty-state-btn">Hemen Alışverişe Başla</RouterLink>
          </div>
          <article v-for="p in fav.items" v-else :key="p.id" class="prd prd--fav">
            <button class="prd__fav" aria-label="Favorilerden çıkar" @click="fav.toggle(p)"><BaseIcon name="heart" :size="18" /></button>
            <div class="prd__left">
              <RouterLink :to="`/urun/${p.id}`" class="prd__img"><ProductImage :product="p" :width="52" /></RouterLink>
            </div>
            <div class="prd__right">
              <div class="prd__info">
                <RouterLink :to="`/urun/${p.id}`" class="prd__name">{{ p.title }}</RouterLink>
                <span v-if="p.author" class="prd__author">{{ p.author }}</span>
                <span class="prd__media">{{ p.format || p.publisher || p.brand || '-' }}</span>
                <button class="prd__tocart" @click="cart.add(p)">{{ inCart(p.id) ? 'Sepette ✓ Bir Tane Daha Ekle' : 'Sepete Ekle' }}</button>
              </div>
              <div class="prd__price">
                <template v-if="p.oldPrice && p.oldPrice > p.price"><s>{{ formatPrice(p.oldPrice) }}</s><b class="prd__disc">{{ formatPrice(p.price) }}</b></template>
                <b v-else>{{ formatPrice(p.price) }}</b>
              </div>
            </div>
          </article>
        </template>
      </section>

      <!-- c: Sipariş Özeti -->
      <aside v-if="tab === 'cart' && cart.items.length" class="summary">
        <h3 class="summary__title">Sipariş Özeti <span>({{ cart.selectedCount }} Ürün)</span></h3>
        <div class="summary__row"><span>Sepet Toplamı</span><span>{{ formatPrice(cart.listTotal) }}</span></div>
        <div class="summary__row"><span>Kargo Ücreti</span><span>{{ cart.selectedItems.length && !cart.shipping ? 'Ücretsiz' : formatPrice(cart.shipping) }}</span></div>

        <div v-if="cart.discount > 0" class="summary__discount">
          <button class="summary__discount-head" :aria-expanded="discountOpen" @click="discountOpen = !discountOpen">
            <span>Toplam İndirim</span>
            <span class="summary__discount-price">-{{ formatPrice(cart.discount) }}</span>
            <BaseIcon name="chevron-down" :size="12" class="summary__chev" :class="{ open: discountOpen }" />
          </button>
          <ul v-show="discountOpen" class="summary__coupons">
            <li v-for="d in discountLines" :key="d.name + d.pct"><span>{{ d.name }} - Sepette %{{ d.pct }} İndirim</span><span>-{{ formatPrice(d.amount) }}</span></li>
          </ul>
        </div>
        <div v-else class="summary__gap" />

        <hr class="summary__line" />
        <div class="summary__row summary__row--paid"><span>Ödenecek Tutar</span><span>{{ formatPrice(cart.total) }}</span></div>
        <button class="summary__btn" :disabled="!cart.selectedItems.length || ordering" @click="checkout">{{ ordering ? 'Gönderiliyor...' : 'Devam Et' }}</button>
        <p v-if="orderError" class="summary__error">{{ orderError }}</p>
        <p class="summary__note">Bu bir okul ödevi örneğidir, ödeme alınmaz.</p>
      </aside>
    </div>

    <!-- Sayfa içi onay penceresi -->
    <div v-if="confirmBox" class="modal" @click.self="confirmBox = null">
      <div class="modal__box" role="dialog" aria-modal="true">
        <button class="modal__x" aria-label="Kapat" @click="confirmBox = null"><BaseIcon name="close" :size="18" /></button>
        <p>{{ confirmBox.text }}</p>
        <div class="modal__btns">
          <button class="modal__btn modal__btn--light" @click="confirmBox = null">Vazgeç</button>
          <button class="modal__btn" @click="runConfirm">Sil</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.basket { padding: 24px 8px 80px; }
.basket__grid {
  display: grid; grid-template-columns: 850px minmax(0, 1fr) 290px;
  grid-template-areas: "a a a" "b . c" "d . c"; align-items: start;
}

/* ---- Süper Fırsatlar ---- */
.deals { grid-area: a; min-width: 0; margin-bottom: 30px; }
.deals__title { margin: 0 0 14px; font-size: 17px; font-weight: 700; color: #084793; line-height: 22px; }
.deals__wrap { position: relative; }
.deals__track { display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.deals__track::-webkit-scrollbar { display: none; }
.deal {
  flex: 0 0 321px; height: 137px; display: flex; gap: 12px; padding: 10px; scroll-snap-align: start;
  border-radius: 13px; background: #f3f5f8;
}
.deal__img { flex: 0 0 119px; height: 117px; display: flex; align-items: center; justify-content: center; border-radius: 10px; background: #fff; overflow: hidden; }
.deal__img :deep(.pimg) { max-height: 110px; }
.deal__info { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.deal__name { font-size: 14px; font-weight: 500; line-height: 18px; color: #000; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.deal__name:hover { text-decoration: underline; }
.deal__author { margin-top: 2px; font-size: 12px; color: #5e6a75; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.deal__bottom { margin-top: auto; display: flex; align-items: flex-end; justify-content: space-between; }
.deal__prices { display: flex; flex-direction: column; }
.deal__prices s { font-size: 12px; color: #797979; }
.deal__prices b { font-size: 17px; font-weight: 700; color: #084793; white-space: nowrap; }
.deal__add {
  position: relative; flex: 0 0 37px; width: 37px; height: 37px; display: flex; align-items: center; justify-content: center;
  border: none; border-radius: 50%; background: #084793; color: #fff; cursor: pointer;
}
.deal__add:hover { filter: brightness(1.15); }
.deal__check { position: absolute; top: -4px; right: -4px; width: 16px; height: 16px; border-radius: 50%; background: #139400; font-size: 10px; line-height: 16px; text-align: center; }
.deals__nav {
  position: absolute; top: 50%; z-index: 2; width: 40px; height: 40px; margin-top: -20px; display: flex; align-items: center; justify-content: center;
  border: none; border-radius: 50%; background: #fff; color: #084793; box-shadow: 0 0 16px rgba(0, 0, 0, .12); cursor: pointer;
}
.deals__nav--prev { left: -20px; }
.deals__nav--next { right: -20px; }

/* ---- Sekmeler ---- */
.basket__main { grid-area: b; min-width: 0; }
.basket__head { display: flex; margin-bottom: 20px; }
.basket__tab {
  height: 40px; padding: 0 20px; display: flex; align-items: center; border: none; border-bottom: 1px solid #5e6a75;
  background: none; color: #5e6a75; font-family: inherit; font-size: 13px; cursor: pointer;
}
.basket__tab span { margin-right: 5px; font-size: 21px; font-weight: 600; line-height: 25.06px; }
.basket__tab.active { border-bottom: 2px solid #084793; color: #084793; }

/* ---- Kargo çubuğu ---- */
.cargo { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 10px; margin-bottom: 12px; background: #f9f9f9; border: 1px solid #e0e0e2; border-radius: 4px; }
.cargo__msg { max-width: 350px; margin: 0; font-size: 13px; line-height: 18px; color: #000; }
.cargo__msg strong { font-weight: 700; }
.cargo__truck-emoji { margin-right: 4px; }
.cargo__bar { flex: 1; max-width: 450px; padding: 0 44px 0 14px; }
.cargo__track { position: relative; height: 10px; margin: 26px 0 8px; }
.cargo__bg, .cargo__fill { position: absolute; top: 2px; left: 0; height: 6px; border-radius: 6px; }
.cargo__bg { right: 0; background: #9fa9b6; }
.cargo__fill { background: linear-gradient(90deg, #b4fa01, #208916); transition: width .4s; }
.cargo__point { position: absolute; top: 50%; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%; background: #414750; }
.cargo__point::after { content: ''; position: absolute; inset: 5px; border-radius: 50%; background: #fff; }
.cargo__point.done { background: #139400; }
.cargo__truck { position: absolute; top: -24px; margin-left: -15px; transition: left .4s; }
.cargo__labels { position: relative; height: 30px; }
.cargo__label { position: absolute; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; white-space: nowrap; font-size: 11px; font-weight: 600; color: #414750; }
.cargo__label:first-child { transform: translateX(-9px); align-items: flex-start; }
.cargo__label small { font-size: 9px; font-weight: 600; }
.cargo__label small.free { color: #139400; }
.cargo__label small.free.active { font-weight: 700; }

/* ---- Tümünü seç ---- */
.all-check { display: flex; align-items: center; justify-content: space-between; padding: 12px; margin-bottom: 12px; background: rgba(94, 106, 117, .04); font-size: 14px; font-weight: 500; }
.all-check__clear { display: flex; align-items: center; gap: 4px; border: none; background: none; font-family: inherit; font-size: 14px; font-weight: 500; color: #5e6a75; cursor: pointer; }
.all-check__clear:hover:not(:disabled) { color: #e20714; }
.all-check__clear:disabled { opacity: .5; cursor: default; }

/* Seçim kutusu: rgba(8,71,147,.1), işaretliyken #084793 + beyaz tik */
.chk { position: relative; display: inline-flex; align-items: center; gap: 10px; cursor: pointer; }
.chk input { position: absolute; opacity: 0; width: 20px; height: 20px; margin: 0; cursor: pointer; }
.chk__box { flex: 0 0 20px; height: 20px; border-radius: 3px; background: rgba(8, 71, 147, .1); }
.chk input:checked + .chk__box { background: #084793 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3.2 3L15 6.5' fill='none' stroke='%23fff' stroke-width='2.2'/%3E%3C/svg%3E") center/16px no-repeat; }
.chk input:focus-visible + .chk__box { outline: 2px solid #084793; outline-offset: 2px; }

/* ---- Ürün satırı ---- */
.prd { position: relative; display: flex; min-height: 170px; padding: 16px 40px; margin: 15px 0; background: rgba(94, 106, 117, .04); }
.prd.is-off .prd__left, .prd.is-off .prd__right { opacity: .55; }
.prd__check { position: absolute; top: 16px; left: 12px; }
.prd__fav {
  position: absolute; top: 12px; right: 12px; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;
  border: none; border-radius: 50%; background: rgba(226, 7, 20, .06); color: #e20714; cursor: pointer;
}
.prd__left { flex: 0 0 88px; display: flex; flex-direction: column; align-items: center; }
.prd__img { width: 84px; height: 84px; display: flex; align-items: center; justify-content: center; background: #fff; }
.prd__img :deep(.pimg) { max-height: 80px; }
.counter { display: flex; align-items: center; justify-content: space-between; width: 84px; height: 24px; margin-top: 10px; border: .5px solid rgba(94, 106, 117, .5); }
.counter button { width: 20px; height: 22px; display: flex; align-items: center; justify-content: center; padding: 0; border: none; background: none; color: #18488f; font-size: 16px; cursor: pointer; }
.counter button:disabled { color: #c4c4c4; cursor: default; }
.counter span { font-size: 13px; font-weight: 600; }
.prd__right { width: calc(100% - 115px); margin-left: 30px; display: flex; justify-content: space-between; gap: 20px; }
.prd__info { display: flex; flex-direction: column; gap: 6px; padding-right: 24px; }
.prd__name { font-size: 16px; font-weight: 500; line-height: 19.09px; color: #000; }
.prd__name:hover { text-decoration: underline; }
.prd__author { font-size: 14px; font-weight: 500; color: #5e6a75; }
.prd__media { font-size: 14px; font-weight: 500; color: #535353; }
.prd__cargo { font-size: 14px; font-weight: 500; color: #084793; }
.prd__cargo b { font-weight: 500; }
.prd__price { align-self: flex-end; display: flex; flex-direction: column; align-items: flex-end; text-align: right; white-space: nowrap; }
.prd__price b { font-size: 16px; font-weight: 700; color: #000; }
.prd__price s { font-size: 13px; color: #5e6a75; }
.prd__disc-label { margin-top: 2px; font-size: 12px; color: #139400; }
.prd__price b.prd__disc { color: #139400; }
.prd--fav { padding-left: 20px; }
.prd__tocart { align-self: flex-start; margin-top: 6px; height: 36px; padding: 0 18px; border: none; border-radius: 6px; background: #084793; color: #fff; font-family: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.prd__tocart:hover { filter: brightness(1.15); }

/* ---- Sipariş özeti ---- */
.summary { grid-area: c; position: sticky; top: 20px; padding: 24px; background: #f9f9fa; }
.summary__title { margin: 0 0 20px; font-size: 18px; font-weight: 600; color: #000; }
.summary__title span { color: #797979; }
.summary__row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; font-weight: 500; color: #000; }
.summary__discount { margin: 17px 0 25px; padding: 10px; background: rgba(19, 148, 0, .06); }
.summary__discount-head { width: 100%; display: flex; align-items: center; gap: 6px; padding: 0; border: none; background: none; font-family: inherit; font-size: 14px; font-weight: 500; color: #000; cursor: pointer; }
.summary__discount-head > span:first-child { flex: 1; text-align: left; }
.summary__discount-price { font-size: 12px; color: #139400; }
.summary__chev { transition: transform .2s; }
.summary__chev.open { transform: rotate(180deg); }
.summary__coupons { margin: 8px 0 0; padding: 0; list-style: none; }
.summary__coupons li { display: flex; justify-content: space-between; gap: 8px; margin-top: 4px; font-size: 12px; color: #139400; }
.summary__coupons li span:last-child { white-space: nowrap; }
.summary__gap { height: 10px; }
.summary__line { margin: 7px 0 20px; border: none; border-top: 1px solid rgba(33, 37, 41, .1); }
.summary__row--paid { margin-bottom: 20px; }
.summary__row--paid span:last-child { color: #084793; font-weight: 600; }
.summary__btn { width: 100%; padding: 12px; border: none; border-radius: 0; background: #084793; color: #fff; font-family: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
.summary__btn:hover:not(:disabled) { filter: brightness(1.15); }
.summary__btn:disabled { background: #b0c3da; cursor: default; }
.summary__error { margin: 10px 0 0; font-size: 12px; color: #e20714; text-align: center; }
.summary__note { margin: 10px 0 0; font-size: 11px; color: #797979; text-align: center; }

/* ---- Boş hal ---- */
.basket__empty-state { grid-column: 1 / -1; padding: 60px 0 150px; text-align: center; color: #000; }
.basket__empty-state h3 { margin: 0; font-size: 16.38px; font-weight: 700; line-height: 25px; }
.basket__empty-state p { margin: 7px 0 0; font-size: 14px; line-height: 21px; }
.basket__note { color: #5e6a75; font-size: 12px !important; }
.basket__empty-state-btn {
  display: inline-block; margin: 31px 6px 0; width: 224px; height: 44px; line-height: 44px; border: none;
  border-radius: 0; background: #084793; color: #fff; font-family: inherit; font-size: 16px; font-weight: 600; cursor: pointer;
}
.basket__empty-state-btn--light { background: #f0f4f9; color: #084793; }

/* ---- Onay penceresi ---- */
.modal { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; background: rgba(0, 0, 0, .45); }
.modal__box { position: relative; width: 400px; padding: 36px 30px 26px; border-radius: 8px; background: #fff; text-align: center; font-size: 15px; font-weight: 500; }
.modal__x { position: absolute; top: 10px; right: 10px; border: none; background: none; cursor: pointer; color: #5e6a75; }
.modal__btns { display: flex; gap: 10px; margin-top: 20px; }
.modal__btn { flex: 1; height: 42px; border: none; border-radius: 6px; background: #084793; color: #fff; font-family: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
.modal__btn--light { background: #f0f4f9; color: #084793; }

@media (max-width: 1240px) {
  .basket__grid { grid-template-columns: minmax(0, 1fr) 20px 290px; }
}
@media (max-width: 900px) {
  .basket__grid { grid-template-columns: 1fr; grid-template-areas: "a" "b" "c"; }
  .summary { position: static; margin-top: 20px; }
  .prd { padding: 16px 16px 16px 40px; }
  .prd__right { flex-direction: column; }
}
</style>
