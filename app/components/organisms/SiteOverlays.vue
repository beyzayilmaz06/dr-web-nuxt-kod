<script setup lang="ts">
// Organizma: Gerçek sitede her sayfada görünen yüzen öğeler:
// 1) Altta çerez izni çubuğu (Kabul Et / Ayarlar) - seçim localStorage'da saklanır, bir kez sorulur.
// 2) Solda "Troy ile 200 TL İndirim" etiketi (× ile kapanır, kapanınca bu oturumda gizli kalır).
// 3) Sağ altta "İndir, Keşfet" mobil uygulama düğmesi.
import { ref, onMounted } from 'vue'

// SSR notu: localStorage/sessionStorage sadece tarayıcıda vardır. Bu yüzden değerler sunucuda değil,
// bileşen tarayıcıda açıldıktan sonra (onMounted) okunur; o zamana kadar bu öğeler gösterilmez.
const KEY = 'dr-cookie-consent'
const mounted = ref(false)
const consent = ref<string | null>(null)
const showSettings = ref(false)
const analytics = ref(false)
const save = (value: string) => { localStorage.setItem(KEY, value); consent.value = value; showSettings.value = false }
const acceptAll = () => save('all')
const saveSettings = () => save(analytics.value ? 'all' : 'necessary')

const qrOpen = ref(false)
const troyOpen = ref(false)
onMounted(() => {
  consent.value = localStorage.getItem(KEY)
  troyOpen.value = sessionStorage.getItem('dr-troy') !== 'closed'
  mounted.value = true
})
// Temsili QR deseni (telif kuralı gereği gerçek QR görseli yok)
const qr = Array.from({ length: 121 }, (_, i) => ((i * 7 + (i % 11) * 3) % 5 < 2))
const closeTroy = () => { troyOpen.value = false; sessionStorage.setItem('dr-troy', 'closed') }
</script>

<template>
  <!-- Troy etiketi -->
  <div v-if="troyOpen" class="troy">
    <RouterLink to="/sayfa/troy-indirim" class="troy__link"><b>TROY</b> ile 200 TL İndirim</RouterLink>
    <button class="troy__close" aria-label="Kapat" @click="closeTroy">×</button>
  </div>

  <!-- Mobil uygulama: gerçek sitedeki sarı "İndir,Keşfet" sekmesi (sağ kenar, alttan 130px).
       Tıklayınca QR kodlu panel açılır, × ile kapanır. -->
  <div class="app-drawer">
    <button class="app-drawer__tab" aria-label="Mobil uygulamayı indir" @click="qrOpen = !qrOpen">
      <svg width="28" height="28" viewBox="0 0 28 28" fill="#0F0F0F" aria-hidden="true">
        <path d="M26.8 4.7a3.5 3.5 0 0 0-3.5-3.5h-4.6a1.2 1.2 0 0 0 0 2.3h4.6c.7 0 1.2.6 1.2 1.2v4.6a1.2 1.2 0 0 0 2.3 0zM26.8 18.7a1.2 1.2 0 0 0-2.3 0v4.6c0 .7-.5 1.2-1.2 1.2h-4.6a1.2 1.2 0 0 0 0 2.3h4.6a3.5 3.5 0 0 0 3.5-3.5zM4.7 24.5c-.7 0-1.2-.5-1.2-1.2v-4.6a1.2 1.2 0 0 0-2.3 0v4.6a3.5 3.5 0 0 0 3.5 3.5h4.6a1.2 1.2 0 0 0 0-2.3zM1.2 9.3a1.2 1.2 0 0 0 2.3 0V4.7c0-.7.5-1.2 1.2-1.2h4.6a1.2 1.2 0 0 0 0-2.3H4.7a3.5 3.5 0 0 0-3.5 3.5z" />
        <path fill-rule="evenodd" d="M12.8 7c0-.6-.5-1.2-1.1-1.2H7c-.6 0-1.2.6-1.2 1.2v4.7c0 .6.6 1.1 1.2 1.1h4.7c.6 0 1.1-.5 1.1-1.1zm-2.3 1.8c0-.4-.3-.6-.6-.6H8.8c-.4 0-.6.2-.6.6v1.1c0 .3.2.6.6.6h1.1c.3 0 .6-.3.6-.6zM21 15.2c.6 0 1.2.5 1.2 1.1V21c0 .6-.6 1.2-1.2 1.2h-4.7c-.6 0-1.1-.6-1.1-1.2v-4.7c0-.6.5-1.1 1.1-1.1zm-3.5 2.9c0-.3.3-.6.6-.6h1.1c.4 0 .6.3.6.6v1.1c0 .4-.2.6-.6.6h-1.1c-.3 0-.6-.2-.6-.6z" />
        <path d="M16.3 5.8a1.2 1.2 0 0 0 0 2.4h3c.3 0 .5.2.5.5v3a1.2 1.2 0 0 0 2.4 0V7c0-.6-.6-1.2-1.2-1.2zM16.3 9.3c-.6 0-1.1.6-1.1 1.2v1.2a1.2 1.2 0 0 0 2.3 0v-1.2c0-.6-.5-1.2-1.2-1.2zM7 15.2c-.6 0-1.2.5-1.2 1.1v2.4a1.2 1.2 0 0 0 2.4 0v-.6c0-.3.2-.6.5-.6h3a1.2 1.2 0 0 0 0-2.3zM11.7 19.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z" />
      </svg>
      <span>İndir,Keşfet</span>
    </button>
    <div v-if="qrOpen" class="app-drawer__panel" role="dialog" aria-label="Mobil uygulama QR kodu">
      <span class="app-drawer__qr" role="img" aria-label="Temsili QR kod"><i v-for="(on, i) in qr" :key="i" :class="{ on }" /></span>
      <button class="app-drawer__close" aria-label="Kapat" @click="qrOpen = false">×</button>
      <RouterLink to="/sayfa/mobil-uygulama" class="app-drawer__more" @click="qrOpen = false">Uygulama hakkında</RouterLink>
    </div>
  </div>

  <!-- Çerez çubuğu -->
  <div v-if="mounted && !consent" class="cookie" role="dialog" aria-label="Çerez tercihleri">
    <div class="container cookie__inner">
      <p class="cookie__text">
        Size daha iyi bir alışveriş deneyimi sunmak için çerezler kullanıyoruz. Ayrıntılı bilgi için
        <RouterLink to="/sayfa/cerez-politikasi">Çerez Politikası</RouterLink>'nı inceleyebilirsiniz.
      </p>
      <div v-if="showSettings" class="cookie__settings">
        <label><input type="checkbox" checked disabled /> Zorunlu çerezler</label>
        <label><input v-model="analytics" type="checkbox" /> Analiz ve kişiselleştirme çerezleri</label>
        <button class="cookie__btn" @click="saveSettings">Kaydet</button>
      </div>
      <div class="cookie__actions">
        <button class="cookie__btn cookie__btn--ghost" @click="showSettings = !showSettings">Ayarlar</button>
        <button class="cookie__btn" @click="acceptAll">Kabul Et</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.troy {
  position: fixed; left: 0; top: 45%; z-index: 40;
  display: flex; align-items: center; gap: 4px; padding: 8px 6px 8px 12px;
  border-radius: 0 8px 8px 0; background: #00a19a; color: #fff; box-shadow: 0 4px 14px rgba(0, 0, 0, .2);
  font-size: 12px; font-weight: 600;
}
.troy__link { max-width: 90px; line-height: 16px; }
.troy__close { width: 20px; height: 20px; padding: 0; border: none; border-radius: 50%; background: rgba(255,255,255,.25); color: #fff; font-size: 14px; line-height: 20px; cursor: pointer; }
.app-drawer__qr { display: grid; grid-template-columns: repeat(11, 1fr); gap: 1px; width: 140px; height: 140px; padding: 8px; background: #fff; }
.app-drawer__qr i.on { background: #0b1f3a; }
.app-drawer { position: fixed; right: 0; bottom: 130px; z-index: 40; display: flex; flex-direction: column; align-items: flex-end; }
.app-drawer__tab {
  display: flex; align-items: center; gap: 8px; height: 52px; padding: 12px 15px;
  border: none; border-radius: 6px 0 0 6px; background: #fcc13f; color: #212529;
  font-family: inherit; font-size: 15px; font-weight: 700; line-height: 23px; cursor: pointer;
}
.app-drawer__tab:hover { filter: brightness(1.04); }
.app-drawer__panel {
  position: absolute; right: 8px; bottom: 62px; width: 220px; padding: 14px;
  border-radius: 10px; background: #fcc13f; box-shadow: 0 8px 24px rgba(0, 0, 0, .2); text-align: center;
}
.app-drawer__panel img { width: 100%; border-radius: 6px; background: #fff; }
.app-drawer__close {
  position: absolute; top: -10px; right: -10px; width: 26px; height: 26px; border: none; border-radius: 6px;
  background: rgba(0, 0, 0, .55); color: #fff; font-size: 18px; line-height: 26px; cursor: pointer;
}
.app-drawer__more { display: inline-block; margin-top: 8px; font-size: 13px; font-weight: 700; color: #212529; text-decoration: underline; }
.cookie { position: fixed; left: 0; right: 0; bottom: 0; z-index: 50; background: #fff; box-shadow: 0 -4px 20px rgba(0, 0, 0, .12); }
.cookie__inner { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; padding-top: 16px; padding-bottom: 16px; }
.cookie__text { flex: 1; min-width: 260px; margin: 0; font-size: 13px; line-height: 20px; color: #253d4e; }
.cookie__text a { color: var(--color-primary); text-decoration: underline; }
.cookie__settings { flex-basis: 100%; order: 3; display: flex; flex-wrap: wrap; align-items: center; gap: 18px; font-size: 13px; }
.cookie__actions { display: flex; gap: 10px; }
.cookie__btn { height: 40px; padding: 0 26px; border: 1px solid var(--color-primary); border-radius: 6px; background: var(--color-primary); color: #fff; font-family: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.cookie__btn--ghost { background: #fff; color: var(--color-primary); }
@media (max-width: 768px) { .troy { display: none; } .app-drawer__tab span { display: none; } }
</style>
