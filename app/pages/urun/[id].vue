<script setup>
// Sayfa: Ürün detay (/urun/:id).
// Ölçüler dr.com.tr ürün sayfasından (1846px ekran): solda 608px görsel alanı, sağda 580px bilgi sütunu,
// başlık 22px/700, Yazar/Yayınevi 13px #5e6a75, fiyat 26px/700, "Sepete Ekle" 417x47 lacivert,
// bilgi kutuları #f9f9fa zemin + 1px #e9e9f4 çerçeve, sekmeler 22px (seçili olan 700 + kırmızı alt çizgi).
// Adres: pages/urun/[id].vue  ->  /urun/20001
// Veri: catalog store -> GET /api/products/:id (ürün + kategori + benzer ürünler), SSR'da sunucuda çekilir.
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useAsyncData, useHead } from '#imports'
import Breadcrumb from '@/components/molecules/Breadcrumb.vue'
import ProductImage from '@/components/atoms/ProductImage.vue'
import ProductCarousel from '@/components/organisms/ProductCarousel.vue'
import { formatPrice } from '@/utils/format'
import { useCatalogStore } from '@/stores/catalog'
import { useCartStore } from '@/stores/cart'
import { useFavoritesStore } from '@/stores/favorites'

const route = useRoute()
const catalog = useCatalogStore()
const cart = useCartStore()
const fav = useFavoritesStore()

const id = computed(() => String(route.params.id))
await useAsyncData(() => 'product:' + id.value, () => catalog.fetchProduct(id.value).catch(() => null), { watch: [id] })
const detail = computed(() => catalog.products[id.value] || null)

const product = computed(() => detail.value?.product || null)
const category = computed(() => detail.value?.category || null)
const isBook = computed(() => !product.value?.category || (category.value?.id || 0) <= 4)
const subLabel = computed(() => detail.value?.sub || null)
const crumbs = computed(() => {
  const list = [{ label: 'Ana sayfa', to: '/' }]
  if (category.value) list.push({ label: category.value.title, to: `/kategori/${category.value.slug}` })
  if (subLabel.value) list.push({ label: subLabel.value.label, to: `/kategori/${category.value.slug}/${subLabel.value.slug}` })
  return list
})
// Sekme başlığı ürün adı olsun (SSR sayesinde arama motorları da görür)
useHead(() => ({ title: product.value ? `${product.value.title} - D&R` : 'D&R' }))

// Örnek veride olmayan bilgileri ürün id'sinden sabit şekilde üretiyoruz (her açılışta aynı çıkar)
const n = computed(() => Number(String(product.value?.id || 0).replace(/\D/g, '')) || 1)
const isFav = computed(() => product.value && fav.has(product.value.id))
const discountRate = computed(() => product.value?.oldPrice ? Math.round((1 - product.value.price / product.value.oldPrice) * 100) : 0)
const barcode = computed(() => '978' + String(605 + (n.value % 300)).padStart(3, '0') + String(n.value * 7919).padStart(7, '0').slice(-7))
const props = computed(() => isBook.value
  ? [
      ['Sayfa Sayısı', 120 + (n.value * 37) % 480],
      ['Dil', product.value.lang || 'Türkçe'],
      ['Yazı Puntosu', 10 + (n.value % 3)],
      ['Boyut', n.value % 2 ? '13,5 x 21' : '13,5 x 20,5'],
      ['İlk Baskı Yılı', 2015 + (n.value % 12)],
      ['Baskı Sayısı', `${1 + (n.value % 9)}. Basım`]
    ]
  : [
      ['Marka', product.value.publisher || '-'],
      ['Ürün Kodu', 'DR' + String(n.value).padStart(6, '0')],
      ['Garanti', '2 Yıl'],
      ['Menşei', n.value % 2 ? 'Çin' : 'Türkiye'],
      ['Kargo', 'Ücretsiz İade'],
      ['Stok', 'Var']
    ])
// "Tahmini 15 Aralık Salı kargoda": bugünden 2 gün sonrası
const shipDate = computed(() => {
  const d = new Date(); d.setDate(d.getDate() + 2)
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })
})
const similar = computed(() => detail.value?.similar || [])

const tab = ref('desc')
const added = ref(false)
const addToCart = () => {
  cart.add(product.value)
  added.value = true
  setTimeout(() => { added.value = false }, 1500)
}
const copied = ref(false)
const share = async () => {
  try { await navigator.clipboard.writeText(location.href); copied.value = true; setTimeout(() => { copied.value = false }, 1500) } catch { /* izin yoksa sessiz geç */ }
}

// Aşağı kayınca üstte çıkan yapışkan "Sepete Ekle" çubuğu
const buyBtn = ref(null)
const sticky = ref(false)
const onScroll = () => { if (buyBtn.value) sticky.value = buyBtn.value.getBoundingClientRect().bottom < 0 }
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <div v-if="product" class="container pdp">
    <Breadcrumb :items="crumbs" :last-bold="false" class="pdp__crumb" />

    <div class="pdp__row">
      <!-- SOL: görsel alanı -->
      <div class="pdp__gallery">
        <span v-if="product.isNew" class="pdp__new">Yeni</span>
        <div class="pdp__tools">
          <button :class="{ 'is-on': isFav }" :aria-label="isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'" @click="fav.toggle(product)">
            <svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 20.6S3 14.7 2.3 9.2C1.9 6 4 3.4 7 3.3c2.2 0 3.9 1.3 5 3 1.1-1.7 2.8-3 5-3 3 .1 5.1 2.7 4.7 5.9C21 14.7 12 20.6 12 20.6z" /></svg>
          </button>
          <button aria-label="Bağlantıyı kopyala" @click="share">
            <svg viewBox="0 0 24 24" width="20" height="20"><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" /></svg>
          </button>
          <span v-if="copied" class="pdp__copied">Bağlantı kopyalandı</span>
        </div>
        <div class="pdp__image"><ProductImage :product="product" :width="340" large /></div>
        <div class="pdp__thumbs"><span class="is-active"><ProductImage :product="product" :width="38" /></span></div>
      </div>

      <!-- SAĞ: bilgiler -->
      <div class="pdp__info">
        <h1 class="pdp__title">{{ product.title }}</h1>
        <div class="pdp__meta">
          <span v-if="product.author"><b>Yazar:</b> <RouterLink :to="`/kategori/${category.slug}`">{{ product.author }}</RouterLink></span>
          <span v-if="product.publisher"><b>{{ isBook ? 'Yayınevi' : 'Marka' }}:</b> <RouterLink :to="`/kategori/${category.slug}`">{{ product.publisher }}</RouterLink></span>
        </div>

        <div class="pdp__proof">
          <span v-if="(product.favCount || 0) + (isFav ? 1 : 0) > 0"><svg viewBox="0 0 24 24" width="17" height="14"><path fill="#e20714" d="M12 20.6S3 14.7 2.3 9.2C1.9 6 4 3.4 7 3.3c2.2 0 3.9 1.3 5 3 1.1-1.7 2.8-3 5-3 3 .1 5.1 2.7 4.7 5.9C21 14.7 12 20.6 12 20.6z" /></svg>
            <strong>{{ (product.favCount || 0) + (isFav ? 1 : 0) }}</strong> kişi favoriledi!</span>
          <span><strong>{{ 1 + (n % 40) + cart.items.filter((i) => i.product.id === product.id).length }}</strong> kişi sepetine ekledi!</span>
        </div>

        <button v-if="isBook" class="pdp__library" @click="fav.toggle(product)">
          <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M4 4h3v16H4zm5 0h3v16H9zm5.3.6 2.9-.8 4.2 15.4-2.9.8z" /></svg>
          {{ isFav ? 'Kitaplığımda' : 'Kitaplığıma Ekle' }}
        </button>

        <div class="pdp__price">
          <span v-if="product.oldPrice" class="pdp__old">{{ formatPrice(product.oldPrice) }}</span>
          <span class="pdp__current">{{ formatPrice(product.price) }}</span>
          <span v-if="discountRate" class="pdp__rate">%{{ discountRate }} İndirim</span>
        </div>

        <template v-if="isBook">
          <span class="pdp__formats-title">Tüm Formatlar (1 Adet)</span>
          <!-- Seçili baskı; tıklayınca aynı kitabın diğer baskıları aranır -->
          <RouterLink class="pdp__variant" :to="{ path: '/arama', query: { q: product.title } }" title="Diğer baskıları gör">{{ product.format || 'İnce Kapak' }}</RouterLink>
        </template>

        <button ref="buyBtn" class="pdp__buy" :class="{ 'is-added': added }" @click="addToCart">{{ added ? 'Sepete Eklendi ✓' : 'Sepete Ekle' }}</button>

        <div class="pdp__badge">
          <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M2 6h12v9H2zm12 3h4l3 3v3h-7zM6 18.5a1.5 1.5 0 1 0 0-.01M17 18.5a1.5 1.5 0 1 0 0-.01" /></svg>
          <span>Tahmini {{ shipDate }} kargoda</span>
        </div>
        <div class="pdp__badge">
          <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 2 3 6v6c0 5 4 9 9 10 5-1 9-5 9-10V6z" /></svg>
          <span>1.000 TL ve üzeri alışverişlerde <b>Kargo Ücretsiz!</b> Altındaki siparişlerde kargo <b>29,90 TL</b>.</span>
        </div>

        <div class="pdp__boxes">
          <div class="pdp__box"><span>Liste Fiyatı:</span> <b>{{ formatPrice(product.oldPrice || product.price) }}</b></div>
          <div class="pdp__box"><span>Barkod:</span> <b>{{ barcode }}</b></div>
        </div>

        <span class="pdp__props-title">Öne Çıkan Bilgiler</span>
        <div class="pdp__props">
          <div v-for="[k, v] in props" :key="k" class="pdp__prop"><span>{{ k }}</span><b>{{ v }}</b></div>
        </div>
        <button class="pdp__all-props" @click="tab = 'desc'; $refs.tabs.scrollIntoView({ behavior: 'smooth' })">Tüm Özellikleri Gör</button>
      </div>
    </div>

    <!-- Sekmeler -->
    <div ref="tabs" class="pdp__tabs">
      <button :class="{ 'is-active': tab === 'desc' }" @click="tab = 'desc'">Ürün Açıklaması</button>
      <button :class="{ 'is-active': tab === 'reviews' }" @click="tab = 'reviews'">Değerlendirme</button>
      <button :class="{ 'is-active': tab === 'return' }" @click="tab = 'return'">İptal ve İade</button>
    </div>
    <section v-if="tab === 'desc'" class="pdp__panel">
      <h2>{{ product.title }} {{ isBook ? 'Kitap ' : '' }}Açıklaması</h2>
      <p v-if="isBook">{{ product.title }}, {{ product.author || 'kolektif bir çalışma' }} imzasıyla {{ product.publisher }} tarafından yayımlandı. Bu sayfa bir okul ödevi için hazırlanmış örnek bir ürün sayfasıdır; açıklama metni temsili olarak yazılmıştır.</p>
      <p v-else>{{ product.title }}, {{ product.publisher }} markasının sevilen ürünlerinden biridir. Bu sayfa bir okul ödevi için hazırlanmış örnek bir ürün sayfasıdır; açıklama metni temsili olarak yazılmıştır.</p>
      <table class="pdp__table"><tbody>
        <tr v-for="[k, v] in props" :key="k"><th>{{ k }}</th><td>{{ v }}</td></tr>
        <tr><th>Barkod</th><td>{{ barcode }}</td></tr>
      </tbody></table>
    </section>
    <section v-else-if="tab === 'reviews'" class="pdp__panel">
      <h2>Değerlendirmeler</h2>
      <p class="pdp__stars"><span v-for="i in 5" :key="i" :class="{ on: i <= (product.rating || 0) }">★</span> {{ product.ratingCount || 0 }} değerlendirme</p>
      <p>Bu ürün için henüz yazılı yorum yapılmamış.</p>
    </section>
    <section v-else class="pdp__panel">
      <h2>İptal ve İade</h2>
      <p>Satın aldığınız ürünü teslim aldığınız tarihten itibaren 14 gün içinde iade edebilirsiniz. Ürünün kullanılmamış ve ambalajının açılmamış olması gerekir.</p>
    </section>

    <ProductCarousel v-if="similar.length" class="pdp__similar" title="Benzer Ürünler" :products="similar" button-icon="cart" @add-to-cart="cart.add" />

    <!-- Yapışkan alt çubuk (aşağı kaydırınca üstte görünür) -->
    <Transition name="bar">
      <div v-if="sticky" class="pdp__bar">
        <div class="container pdp__bar-inner">
          <ProductImage :product="product" :width="40" />
          <div class="pdp__bar-name"><b>{{ product.title }}</b><span>{{ product.author || product.publisher }}</span></div>
          <span class="pdp__bar-price">{{ formatPrice(product.price) }}</span>
          <button class="pdp__buy pdp__buy--bar" @click="addToCart">Sepete Ekle</button>
        </div>
      </div>
    </Transition>
  </div>

  <div v-else class="container pdp__404">
    <h1>Ürün bulunamadı</h1>
    <RouterLink to="/">Ana sayfaya dön</RouterLink>
  </div>
</template>

<style scoped>
.pdp { padding-bottom: 60px; }
.pdp .pdp__crumb { padding: 27px 0 13px; } /* gerçek sitede ürün sayfasında sayfa yolu daha sıkı */
.pdp__row { display: flex; gap: 20px; margin: 0 0 0 -8px; }

/* Sol: 608px görsel alanı */
.pdp__gallery { position: relative; flex: 0 0 608px; }
.pdp__new { position: absolute; left: 0; top: 0; z-index: 1; width: 120px; height: 30px; line-height: 30px; text-align: center; border-radius: 5px; background: var(--color-primary); color: #fff; font-size: 12px; font-weight: 500; }
.pdp__tools { position: absolute; right: 15px; top: 0; z-index: 1; display: flex; gap: 15px; align-items: center; }
.pdp__tools button { width: 20px; height: 20px; padding: 0; border: none; background: none; color: #07152d; }
.pdp__tools svg { fill: none; stroke: currentColor; stroke-width: 1.6; }
.pdp__tools .is-on svg { fill: var(--color-accent); stroke: var(--color-accent); }
.pdp__copied { position: absolute; right: 0; top: 26px; white-space: nowrap; font-size: 12px; color: var(--color-success); }
.pdp__image { height: 645px; padding: 25px; display: flex; align-items: center; justify-content: center; border-radius: 6px; }
.pdp__thumbs { display: flex; gap: 8px; padding-left: 0; }
.pdp__thumbs span { width: 92px; height: 57px; display: flex; align-items: center; justify-content: center; border: 1px solid #e9e9f4; border-radius: 5px; overflow: hidden; }
.pdp__thumbs .is-active { border-color: var(--color-primary); }

/* Sağ: 580px bilgi sütunu */
.pdp__info { flex: 0 0 580px; margin-left: auto; }
.pdp__title { margin: 0; font-size: 22px; font-weight: 700; line-height: 33px; color: var(--color-text); }
.pdp__meta { display: flex; flex-wrap: wrap; gap: 4px 30px; margin-top: 5px; font-size: 13px; line-height: 20px; color: #5e6a75; }
.pdp__meta b { font-weight: 600; }
.pdp__meta a { font-weight: 500; }
.pdp__meta a:hover { color: var(--color-primary); text-decoration: underline; }
.pdp__proof { display: flex; flex-direction: column; gap: 2px; margin-top: 10px; font-size: 13px; font-weight: 500; color: var(--color-primary); }
.pdp__proof span { display: flex; align-items: center; gap: 4px; }
.pdp__proof strong { color: var(--color-accent); font-weight: 700; }
.pdp__library { display: inline-flex; align-items: center; gap: 6px; margin-top: 12px; padding: 0; border: none; background: none; font-family: inherit; font-size: 14px; font-weight: 500; color: var(--color-primary); }
.pdp__library:hover { text-decoration: underline; }
.pdp__price { display: flex; align-items: center; gap: 12px; margin-top: 10px; }
.pdp__current { font-size: 26px; font-weight: 700; line-height: 33px; color: var(--color-text); }
.pdp__old { font-size: 16px; color: var(--color-muted); text-decoration: line-through; }
.pdp__rate { padding: 2px 8px; border-radius: 4px; background: var(--color-accent); color: #fff; font-size: 12px; font-weight: 600; }
.pdp__formats-title { display: block; margin-top: 30px; font-size: 14px; font-weight: 600; line-height: 21px; color: var(--color-text); }
.pdp__variant { display: inline-flex; align-items: center; justify-content: center; margin-top: 5px; width: 130px; height: 46px; border: 1px solid var(--color-accent); border-radius: 4px; background: #fff; font-family: inherit; font-size: 12px; font-weight: 600; color: #000; }
.pdp__buy {
  display: block; width: 417px; height: 47px; margin-top: 25px; border: none; border-radius: 5px;
  background: var(--color-primary); color: #fff; font-family: inherit; font-size: 18px; font-weight: 400;
}
.pdp__buy:hover { filter: brightness(1.15); }
.pdp__buy.is-added { background: var(--color-success); }
.pdp__badge {
  display: flex; align-items: center; gap: 19px; margin-top: 28px; padding: 16px 18px 16px 18px;
  background: #f9f9fa; border: 1px solid #e9e9f4; border-radius: 5px;
  font-size: 14px; font-weight: 500; line-height: 21px; color: var(--color-primary);
}
.pdp__badge + .pdp__badge { margin-top: 3px; }
.pdp__badge b { color: #000; }
.pdp__badge svg { flex-shrink: 0; }
.pdp__boxes { display: flex; gap: 10px; margin-top: 43px; }
.pdp__box { flex: 1; height: 39px; display: flex; align-items: center; gap: 4px; padding: 0 40px; background: #f9fafc; border: 1px solid #e9e9f4; border-radius: 5px; font-size: 13px; }
.pdp__box span { font-weight: 500; color: #5e6a75; }
.pdp__box b { font-weight: 600; color: #000; }
.pdp__props-title { display: block; margin-top: 25px; font-size: 15px; font-weight: 600; line-height: 20px; color: #000; }
.pdp__props { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px 10px; margin-top: 9px; }
.pdp__prop { height: 64px; padding: 11px; display: flex; flex-direction: column; background: #f9fafc; border: 1px solid #e9e9f4; border-radius: 5px; }
.pdp__prop span { font-size: 11px; font-weight: 600; line-height: 16px; color: #5e6a75; }
.pdp__prop b { margin-top: 6px; font-size: 14px; font-weight: 600; line-height: 21px; color: #000; }
.pdp__all-props { margin-top: 11px; padding: 0; border: none; background: none; font-family: inherit; font-size: 13px; font-weight: 600; color: var(--color-primary); text-decoration: underline; }

/* Sekmeler */
.pdp__tabs { display: flex; gap: 60px; margin-top: 160px; }
.pdp__tabs button { position: relative; padding: 8px 0; border: none; background: none; font-family: inherit; font-size: 22px; font-weight: 500; line-height: 33px; color: #000; }
.pdp__tabs .is-active { font-weight: 700; }
.pdp__tabs .is-active::after { content: ''; position: absolute; left: 0; right: 0; bottom: 4px; height: 2px; background: var(--color-accent); }
.pdp__panel { margin-top: 50px; font-size: 14px; line-height: 21px; color: var(--color-text); }
.pdp__panel h2 { margin: 0 0 20px; font-size: 22.5px; font-weight: 700; line-height: 34px; }
.pdp__table { margin-top: 20px; border-collapse: collapse; min-width: 420px; }
.pdp__table th, .pdp__table td { padding: 8px 12px; border: 1px solid #e9e9f4; text-align: left; font-size: 13px; }
.pdp__table th { width: 160px; background: #f9fafc; font-weight: 600; color: #5e6a75; }
.pdp__stars { font-size: 16px; color: #5e6a75; }
.pdp__stars span { color: #d6d6d6; }
.pdp__stars .on { color: #ffc107; }
.pdp__similar { margin-top: 50px; }

/* Yapışkan çubuk */
.pdp__bar { position: fixed; left: 0; right: 0; top: 0; z-index: 70; background: #fff; box-shadow: 0 2px 10px rgba(0, 0, 0, .12); }
.pdp__bar-inner { display: flex; align-items: center; gap: 16px; height: 80px; }
.pdp__bar-name { display: flex; flex-direction: column; font-size: 13px; color: var(--color-text); }
.pdp__bar-name span { font-size: 12px; font-weight: 600; }
.pdp__bar-price { margin-left: auto; margin-right: 180px; font-size: 18px; font-weight: 600; }
.pdp__buy--bar { width: 330px; height: 50px; margin: 0; font-weight: 600; font-size: 16px; }
.bar-enter-active, .bar-leave-active { transition: transform .2s; }
.bar-enter-from, .bar-leave-to { transform: translateY(-100%); }
.pdp__404 { padding: 80px 0; text-align: center; }

@media (max-width: 1100px) {
  .pdp__row { flex-direction: column; margin: 0; }
  .pdp__gallery, .pdp__info { flex: none; width: 100%; }
  .pdp__image { height: 420px; }
  .pdp__buy { width: 100%; }
  .pdp__bar-price { margin-right: 0; }
  .pdp__buy--bar { width: 160px; }
  .pdp__tabs { gap: 24px; margin-top: 40px; overflow-x: auto; }
  .pdp__tabs button { font-size: 16px; white-space: nowrap; }
}
</style>
