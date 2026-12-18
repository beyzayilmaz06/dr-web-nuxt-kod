<script setup>
// Sayfa: Hesabım (/hesabim). Giriş yapılmadıysa giriş sayfasına yönlendirir.
// Üye bilgileri, (demo) siparişler ve kısayollar. Çıkış Yap oturumu kapatır.
import { useRouter } from '#imports'
import { useUserStore } from '@/stores/user'
import { useFavoritesStore } from '@/stores/favorites'
import { useCartStore } from '@/stores/cart'
import { formatPrice } from '@/utils/format'

const router = useRouter()
const user = useUserStore()
const fav = useFavoritesStore()
const cart = useCartStore()
import { onMounted } from 'vue'
import { useCounterStore } from '@/stores/counter'
const counter = useCounterStore() // bu oturumda gezilen sayfa sayısı (layout her sayfada artırır)
// Üyelik bilgisi tarayıcıda (localStorage) olduğu için kontrol tarayıcıda yapılır
onMounted(() => {
  user.restore()
  if (!user.isLoggedIn) router.replace({ path: '/login', query: { next: '/hesabim' } })
})
const logout = () => { user.logout(); router.push('/') }
const date = (iso) => new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
</script>

<template>
  <div v-if="user.user" class="container acc">
    <aside class="acc__menu">
      <p class="acc__hello">Merhaba, <b>{{ user.user.name }} {{ user.user.surname }}</b></p>
      <p class="acc__visits">Bu oturumda <b>{{ counter.count }}</b> sayfa gezdin.</p>
      <RouterLink to="/hesabim" class="is-active">Hesabım</RouterLink>
      <RouterLink to="/favori-listem">Favori Listem ({{ fav.count }})</RouterLink>
      <RouterLink to="/sepetim">Sepetim ({{ cart.count }})</RouterLink>
      <button @click="logout">Çıkış Yap</button>
    </aside>

    <section class="acc__main">
      <h1>Üyelik Bilgilerim</h1>
      <dl class="acc__info">
        <div><dt>Ad Soyad</dt><dd>{{ user.user.name }} {{ user.user.surname }}</dd></div>
        <div><dt>E-posta</dt><dd>{{ user.user.email }}</dd></div>
        <div><dt>Üyelik Tarihi</dt><dd>{{ date(user.user.createdAt) }}</dd></div>
        <div><dt>Ticari İleti İzni</dt><dd>{{ user.user.marketing ? 'Var' : 'Yok' }}</dd></div>
      </dl>

      <h2>Siparişlerim</h2>
      <p v-if="!user.user.orders?.length" class="acc__empty">Henüz siparişiniz yok.</p>
      <table v-else class="acc__orders">
        <thead><tr><th>Sipariş No</th><th>Tarih</th><th>Ürün</th><th>Tutar</th></tr></thead>
        <tbody>
          <tr v-for="o in user.user.orders" :key="o.no"><td>{{ o.no }}</td><td>{{ date(o.date) }}</td><td>{{ o.count }} adet</td><td>{{ formatPrice(o.total) }}</td></tr>
        </tbody>
      </table>
      <p class="acc__demo">Bu bir okul ödevi örneğidir; bilgiler sadece bu tarayıcıda saklanır.</p>
    </section>
  </div>
</template>

<style scoped>
.acc { display: flex; gap: 20px; align-items: flex-start; padding: 40px 8px 80px; }
.acc__menu { flex: 0 0 220px; display: flex; flex-direction: column; padding: 16px; border: 1px solid #e9e9f4; border-radius: 6px; }
.acc__visits { margin: -6px 0 12px; font-size: 12px; color: #5e6a75; }
.acc__hello { margin: 0 0 12px; font-size: 14px; color: var(--color-text); }
.acc__menu a, .acc__menu button { padding: 8px 0; border: none; background: none; text-align: left; font-family: inherit; font-size: 14px; font-weight: 500; color: var(--color-text); }
.acc__menu a:hover, .acc__menu .is-active { color: var(--color-primary); }
.acc__menu .is-active { font-weight: 700; }
.acc__menu button { margin-top: 8px; border-top: 1px solid #e9e9f4; padding-top: 14px; color: #e20a14; }
.acc__main { flex: 1; }
.acc__main h1 { margin: 0 0 16px; font-size: 24px; font-weight: 600; color: var(--color-text); }
.acc__main h2 { margin: 30px 0 12px; font-size: 18px; font-weight: 700; color: var(--color-text); }
.acc__info { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin: 0; }
.acc__info div { padding: 11px; background: #f9fafc; border: 1px solid #e9e9f4; border-radius: 5px; }
.acc__info dt { font-size: 11px; font-weight: 600; color: #5e6a75; }
.acc__info dd { margin: 6px 0 0; font-size: 14px; font-weight: 600; color: #000; }
.acc__empty { font-size: 14px; color: #5e6a75; }
.acc__orders { width: 100%; border-collapse: collapse; font-size: 13px; }
.acc__orders th, .acc__orders td { padding: 10px 12px; border-bottom: 1px solid #e9e9f4; text-align: left; }
.acc__orders th { background: #f9fafc; color: #5e6a75; font-weight: 600; }
.acc__demo { margin-top: 24px; font-size: 12px; color: #868f97; }
@media (max-width: 900px) { .acc { flex-direction: column; } .acc__menu { width: 100%; flex: none; } }
</style>
