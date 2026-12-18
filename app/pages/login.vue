<script setup>
// Sayfa: Giriş Yap / Üye Ol (/login ve /uyeol). Gerçek sitedeki gibi tek kutuda iki sekme.
// Ölçüler dr.com.tr/login'den: 342px genişlik, sekme kutusu #eef4fb zemin, seçili sekme beyaz,
// 50px yüksek inputlar (2px #e6eaef çerçeve, 6px köşe), 45px lacivert buton.
// ÖNEMLİ: Bu sahte bir üyeliktir; bilgiler sadece bu tarayıcıda saklanır, hiçbir yere gönderilmez.
import { ref, reactive, computed } from 'vue'
import { useRoute, useRouter } from '#imports'
import { useUserStore, passwordRules, isEmail } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const user = useUserStore()
const tab = computed(() => (route.path === '/uyeol' ? 'register' : 'login'))
const goTo = (name) => { error.value = ''; existing.value = ''; info.value = ''; router.replace({ path: name === 'register' ? '/uyeol' : '/login', query: route.query }) }
const afterLogin = () => router.push(route.query.next || '/hesabim')

const error = ref('')
const info = ref('')
const busy = ref(false)
const existing = ref('') // zaten kayıtlı e-posta
const loginWithExisting = () => { login.email = existing.value; existing.value = ''; goTo('login') }
const showPass = ref(false)

// --- Giriş ---
const login = reactive({ email: '', password: '', remember: true })
const submitLogin = async () => {
  error.value = ''
  if (!isEmail(login.email)) return (error.value = 'Lütfen geçerli bir e-posta adresi girin.')
  if (!login.password) return (error.value = 'Lütfen şifrenizi girin.')
  busy.value = true
  try { await user.login(login.email, login.password, login.remember); afterLogin() }
  catch (e) { error.value = e.message }
  finally { busy.value = false }
}

// --- Üye Ol ---
const reg = reactive({ name: '', surname: '', email: '', password: '', marketing: false, contract: false, kvkk: false })
const rules = computed(() => passwordRules(reg.password))
const submitRegister = async () => {
  error.value = ''
  if (!reg.name.trim() || !reg.surname.trim()) return (error.value = 'Lütfen adınızı ve soyadınızı girin.')
  if (!isEmail(reg.email)) return (error.value = 'Lütfen geçerli bir e-posta adresi girin.')
  if (!Object.values(rules.value).every(Boolean)) return (error.value = 'Şifreniz en az 6 karakter, 1 harf ve 1 rakam içermelidir.')
  if (!reg.contract || !reg.kvkk) return (error.value = 'Üyelik Sözleşmesi ve Aydınlatma Metni onaylanmalıdır.')
  busy.value = true
  try { await user.register(reg); afterLogin() }
  catch (e) {
    error.value = e.message
    // Bu e-posta bu tarayıcıda daha önce kayıtlıysa: Giriş Yap sekmesine e-postayla geçme bağlantısı göster
    if (e.code === 'EXISTS') existing.value = reg.email
  }
  finally { busy.value = false }
}

// Bu örnekte olmayan yöntemler: kullanıcıya bilgi ver
const notAvailable = (what) => { error.value = ''; info.value = `${what} bu okul ödevi örneğinde yok. Lütfen e-posta ile devam edin.` }
</script>

<template>
  <div class="container auth">
    <div class="auth__box">
      <section class="auth__tabs">
        <button :class="{ 'is-active': tab === 'login' }" @click="goTo('login')">Giriş Yap</button>
        <button :class="{ 'is-active': tab === 'register' }" @click="goTo('register')">Üye Ol</button>
      </section>

      <p v-if="error" class="auth__msg auth__msg--error" role="alert">
        {{ error }}
        <button v-if="existing" type="button" class="auth__msg-link" @click="loginWithExisting">Bu e-postayla giriş yap</button>
      </p>
      <p v-if="info" class="auth__msg">{{ info }}</p>

      <!-- GİRİŞ -->
      <form v-if="tab === 'login'" class="auth__form" novalidate @submit.prevent="submitLogin">
        <input v-model="login.email" class="auth__input" type="email" placeholder="E-posta Adresi" autocomplete="email" />
        <div class="auth__pass">
          <input v-model="login.password" class="auth__input" :type="showPass ? 'text' : 'password'" placeholder="Şifre" autocomplete="current-password" />
          <button type="button" class="auth__eye" :aria-label="showPass ? 'Şifreyi gizle' : 'Şifreyi göster'" @click="showPass = !showPass">
            <svg viewBox="0 0 24 24" width="20" height="20"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" /><circle cx="12" cy="12" r="3" /><path v-if="!showPass" d="M3 3l18 18" /></svg>
          </button>
        </div>
        <div class="auth__row">
          <label class="auth__check"><input v-model="login.remember" type="checkbox" /> Beni Hatırla</label>
          <button type="button" class="auth__forgot" @click="notAvailable('Şifre sıfırlama')">Şifremi Unuttum</button>
        </div>
        <button class="auth__submit" :disabled="busy">Giriş Yap</button>
      </form>

      <!-- ÜYE OL -->
      <form v-else class="auth__form" novalidate @submit.prevent="submitRegister">
        <div class="auth__two">
          <input v-model="reg.name" class="auth__input" type="text" placeholder="Adınız*" autocomplete="given-name" />
          <input v-model="reg.surname" class="auth__input" type="text" placeholder="Soyadınız*" autocomplete="family-name" />
        </div>
        <input v-model="reg.email" class="auth__input" type="email" placeholder="E-posta Adresiniz*" autocomplete="email" />
        <div class="auth__pass">
          <input v-model="reg.password" class="auth__input" :type="showPass ? 'text' : 'password'" placeholder="Şifre" autocomplete="new-password" />
          <button type="button" class="auth__eye" :aria-label="showPass ? 'Şifreyi gizle' : 'Şifreyi göster'" @click="showPass = !showPass">
            <svg viewBox="0 0 24 24" width="20" height="20"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" /><circle cx="12" cy="12" r="3" /><path v-if="!showPass" d="M3 3l18 18" /></svg>
          </button>
        </div>
        <ul class="auth__rules">
          <li :class="{ ok: rules.length }">6 Karakter</li>
          <li :class="{ ok: rules.letter }">1 Harf</li>
          <li :class="{ ok: rules.digit }">1 Rakam</li>
        </ul>
        <label class="auth__consent"><input v-model="reg.marketing" type="checkbox" /> <span>Kampanya ve duyurular için tarafıma ticari elektronik ileti gönderilmesine izin veriyorum. (İsteğe bağlı)</span></label>
        <label class="auth__consent"><input v-model="reg.contract" type="checkbox" /> <span><RouterLink to="/sayfa/uyelik-sozlesmesi" target="_blank">Üyelik Sözleşmesi</RouterLink>'ni okudum, onaylıyorum.</span></label>
        <label class="auth__consent"><input v-model="reg.kvkk" type="checkbox" /> <span><RouterLink to="/sayfa/aydinlatma-metni" target="_blank">Üyelik Aydınlatma Metni</RouterLink>'ni okudum, anladım.</span></label>
        <button class="auth__submit auth__submit--reg" :disabled="busy">Üye ol</button>
      </form>

      <div class="auth__divider"><span>VEYA</span></div>
      <button v-if="tab === 'login'" type="button" class="auth__other" @click="notAvailable('Telefon numarası ile giriş')">
        <svg viewBox="0 0 24 24" width="18" height="18"><rect x="6" y="2" width="12" height="20" rx="2" /><path d="M10 18h4" /></svg>
        <span>Telefon numarası ile giriş yap</span>
      </button>
      <button type="button" class="auth__other" @click="notAvailable('Google ile giriş')">
        <svg viewBox="0 0 24 24" width="16" height="16"><path fill="#4285f4" stroke="none" d="M22 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.6a4.8 4.8 0 0 1-2.1 3.1v2.6h3.4c2-1.8 3.1-4.5 3.1-7.5z" /><path fill="#34a853" stroke="none" d="M12 22c2.8 0 5.2-.9 6.9-2.5l-3.4-2.6c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.7v2.7A10 10 0 0 0 12 22z" /><path fill="#fbbc05" stroke="none" d="M6.2 13.6a6 6 0 0 1 0-3.8V7.1H2.7a10 10 0 0 0 0 9z" /><path fill="#ea4335" stroke="none" d="M12 6c1.5 0 2.9.5 4 1.6l3-3A10 10 0 0 0 2.7 7.1l3.5 2.7C7 7.8 9.3 6 12 6z" /></svg>
        <span>Google ile {{ tab === 'login' ? 'giriş yap' : 'üye ol' }}</span>
      </button>
      <p class="auth__privacy"><RouterLink to="/sayfa/gizlilik-ilkesi">Gizlilik İlkesi</RouterLink></p>
      <p class="auth__demo">Bu bir okul ödevi örneğidir: üyelik bilgileri sadece bu tarayıcıda saklanır, hiçbir yere gönderilmez.</p>
    </div>
  </div>
</template>

<style scoped>
.auth { padding: 14px 8px 80px; }
.auth__box { width: 342px; margin: 0 auto; }
.auth__tabs { display: flex; padding: 4px; background: #eef4fb; border-radius: 5px; }
.auth__tabs button { flex: 1; height: 44px; border: none; border-radius: 5px; background: none; font-family: inherit; font-size: 14px; font-weight: 600; color: var(--color-text); }
.auth__tabs .is-active { background: #fff; color: var(--color-primary); }
.auth__msg { margin: 14px 0 0; padding: 10px 12px; border-radius: 6px; background: #eef4fb; font-size: 13px; color: var(--color-primary); }
.auth__msg-link { display: block; margin-top: 4px; padding: 0; border: none; background: none; font: inherit; font-weight: 700; color: #084793; text-decoration: underline; cursor: pointer; }
.auth__msg--error { background: #fdecee; color: #e20a14; }
.auth__form { display: flex; flex-direction: column; gap: 8px; margin-top: 20px; }
.auth__input {
  width: 100%; height: 50px; padding: 0 14px; border: 2px solid #e6eaef; border-radius: 6px; background: #fff;
  font-family: inherit; font-size: 14px; color: #000; outline: none;
}
.auth__input::placeholder { color: #868f97; }
.auth__input:focus { border-color: var(--color-primary); }
.auth__two { display: flex; gap: 10px; }
.auth__pass { position: relative; }
.auth__pass .auth__input { padding-right: 44px; }
.auth__eye { position: absolute; right: 14px; top: 15px; width: 20px; height: 20px; padding: 0; border: none; background: none; }
.auth__eye svg, .auth__other svg { fill: none; stroke: #000; stroke-width: 1.5; }
.auth__row { display: flex; justify-content: space-between; align-items: center; margin-top: 0; }
.auth__check { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #000; cursor: pointer; flex-direction: row-reverse; }
.auth__check input { accent-color: var(--color-primary); }
.auth__forgot { padding: 0; border: none; background: none; font-family: inherit; font-size: 12px; font-weight: 500; color: #e20a14; }
.auth__forgot:hover { text-decoration: underline; }
.auth__submit {
  height: 45px; margin-top: 101px; border: none; border-radius: 6px; background: var(--color-primary);
  font-family: inherit; font-size: 16px; font-weight: 500; color: #fff;
}
.auth__submit--reg { margin-top: 40px; }
.auth__submit:hover { filter: brightness(1.15); }
.auth__submit:disabled { opacity: .7; }
.auth__rules { display: flex; justify-content: space-between; margin: 8px 0 12px; padding: 0 0 0 18px; font-size: 12px; font-weight: 500; color: #5e6a75; }
.auth__rules li { width: 33%; }
.auth__rules .ok { color: var(--color-success); }
.auth__consent { display: flex; gap: 8px; align-items: flex-start; margin-top: 6px; font-size: 12px; font-weight: 300; line-height: 18px; color: var(--color-text); cursor: pointer; }
.auth__consent input { margin-top: 2px; accent-color: var(--color-primary); }
.auth__consent a { color: var(--color-primary); }
.auth__divider { position: relative; margin: 20px 0 15px; text-align: center; }
.auth__divider::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: #e6eaef; }
.auth__divider span { position: relative; padding: 0 10px; background: #fff; font-size: 12px; font-weight: 500; color: #868f97; }
.auth__other {
  width: 100%; height: 38px; margin-bottom: 10px; display: flex; align-items: center; justify-content: center; gap: 8px;
  border: 1px solid #d0d5dd; border-radius: 6px; background: #fff; font-family: inherit; font-size: 13px; font-weight: 600; color: var(--color-text);
}
.auth__other:hover { border-color: var(--color-primary); }
.auth__privacy { margin: 6px 0 0; text-align: center; font-size: 13px; font-weight: 500; }
.auth__privacy a:hover { text-decoration: underline; }
.auth__demo { margin: 16px 0 0; font-size: 11px; color: #868f97; text-align: center; }
</style>
