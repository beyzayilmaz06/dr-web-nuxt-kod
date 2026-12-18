<script setup lang="ts">
// Organizma: Giriş Yap / Üye Ol kutusu (gerçek sitedeki gibi tek kutuda iki sekme).
// Ölçüler dr.com.tr/login: 342px genişlik, sekme kutusu #eef4fb, 50px inputlar (2px #e6eaef), 45px lacivert buton.
// Giriş sayfası, kayıt sayfası ve giriş penceresi (LoginModal) bu organizmayı kullanır.
// İşlemler useAuth composable'ı ile (Firebase Authentication ya da demo modu), doğrulama useFormValidation ile.
import { ref, computed } from 'vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import { useAuth } from '~/composables/useAuth'
import { rules, useFormValidation } from '~/composables/useFormValidation'

const props = withDefaults(defineProps<{ tab: 'login' | 'register'; compact?: boolean }>(), { compact: false })
const emit = defineEmits<{ 'update:tab': [tab: 'login' | 'register']; done: [] }>()

const { login, register, pending, error } = useAuth()
const showPass = ref(false)
const info = ref('')

// ---- Giriş formu ----
const loginForm = useFormValidation({ email: '', password: '' }, {
  email: [rules.required('Lütfen e-posta adresinizi girin.'), rules.email()],
  password: [rules.required('Lütfen şifrenizi girin.')]
})
const remember = ref(true)
async function submitLogin () {
  if (!loginForm.validate()) return
  if (await login({ email: loginForm.values.email, password: loginForm.values.password, remember: remember.value })) emit('done')
}

// ---- Kayıt formu ----
const regForm = useFormValidation({ name: '', surname: '', email: '', password: '' }, {
  name: [rules.required('Adınızı girin.'), rules.name()],
  surname: [rules.required('Soyadınızı girin.'), rules.name()],
  email: [rules.required('E-posta adresinizi girin.'), rules.email()],
  password: [rules.required('Şifre belirleyin.'), rules.minLength(6, 'Şifre en az 6 karakter olmalı.'), rules.password()]
})
const marketing = ref(false)
const contract = ref(false)
const kvkk = ref(false)
const consentError = ref('')
const pass = computed(() => regForm.values.password)
const passRules = computed(() => ({ length: pass.value.length >= 6, letter: /[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(pass.value), digit: /\d/.test(pass.value) }))
async function submitRegister () {
  consentError.value = !contract.value || !kvkk.value ? 'Üyelik Sözleşmesi ve Aydınlatma Metni onaylanmalıdır.' : ''
  if (!regForm.validate() || consentError.value) return
  const v = regForm.values
  if (await register({ name: v.name, surname: v.surname, email: v.email, password: v.password, marketing: marketing.value })) emit('done')
}

const switchTo = (t: 'login' | 'register') => { error.value = ''; info.value = ''; emit('update:tab', t) }
const notAvailable = (what: string) => { error.value = ''; info.value = `${what} bu ders projesinde yok. Lütfen e-posta ile devam edin.` }
const errorText = computed(() => error.value || consentError.value)
const tabIs = (t: 'login' | 'register') => props.tab === t
</script>

<template>
  <div class="auth__box" :class="{ 'auth__box--compact': compact }">
    <div class="auth__tabs" role="tablist">
      <button type="button" role="tab" :aria-selected="tabIs('login')" :class="{ 'is-active': tabIs('login') }" @click="switchTo('login')">Giriş Yap</button>
      <button type="button" role="tab" :aria-selected="tabIs('register')" :class="{ 'is-active': tabIs('register') }" @click="switchTo('register')">Üye Ol</button>
    </div>

    <BaseAlert v-if="errorText" type="error" class="auth__msg">{{ errorText }}</BaseAlert>
    <BaseAlert v-if="info" class="auth__msg">{{ info }}</BaseAlert>

    <!-- GİRİŞ -->
    <form v-if="tabIs('login')" class="auth__form" novalidate @submit.prevent="submitLogin">
      <label class="sr-only" for="login-email">E-posta Adresi</label>
      <input id="login-email" v-model="loginForm.values.email" class="auth__input" :class="{ 'is-invalid': loginForm.errors.email }" type="email" placeholder="E-posta Adresi" autocomplete="email" @blur="loginForm.touch('email')" />
      <p v-if="loginForm.errors.email" class="auth__err">{{ loginForm.errors.email }}</p>
      <div class="auth__pass">
        <label class="sr-only" for="login-pass">Şifre</label>
        <input id="login-pass" v-model="loginForm.values.password" class="auth__input" :class="{ 'is-invalid': loginForm.errors.password }" :type="showPass ? 'text' : 'password'" placeholder="Şifre" autocomplete="current-password" @blur="loginForm.touch('password')" />
        <button type="button" class="auth__eye" :aria-label="showPass ? 'Şifreyi gizle' : 'Şifreyi göster'" @click="showPass = !showPass">
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" /><circle cx="12" cy="12" r="3" /><path v-if="!showPass" d="M3 3l18 18" /></svg>
        </button>
      </div>
      <p v-if="loginForm.errors.password" class="auth__err">{{ loginForm.errors.password }}</p>
      <div class="auth__row">
        <label class="auth__check"><input v-model="remember" type="checkbox" /> Beni Hatırla</label>
        <RouterLink to="/sifremi-unuttum" class="auth__forgot">Şifremi Unuttum</RouterLink>
      </div>
      <button type="submit" class="auth__submit" :class="{ 'auth__submit--compact': compact }" :disabled="pending">{{ pending ? 'Giriş yapılıyor...' : 'Giriş Yap' }}</button>
    </form>

    <!-- ÜYE OL -->
    <form v-else class="auth__form" novalidate @submit.prevent="submitRegister">
      <div class="auth__two">
        <div>
          <label class="sr-only" for="reg-name">Adınız</label>
          <input id="reg-name" v-model="regForm.values.name" class="auth__input" :class="{ 'is-invalid': regForm.errors.name }" type="text" placeholder="Adınız*" autocomplete="given-name" @blur="regForm.touch('name')" />
          <p v-if="regForm.errors.name" class="auth__err">{{ regForm.errors.name }}</p>
        </div>
        <div>
          <label class="sr-only" for="reg-surname">Soyadınız</label>
          <input id="reg-surname" v-model="regForm.values.surname" class="auth__input" :class="{ 'is-invalid': regForm.errors.surname }" type="text" placeholder="Soyadınız*" autocomplete="family-name" @blur="regForm.touch('surname')" />
          <p v-if="regForm.errors.surname" class="auth__err">{{ regForm.errors.surname }}</p>
        </div>
      </div>
      <label class="sr-only" for="reg-email">E-posta</label>
      <input id="reg-email" v-model="regForm.values.email" class="auth__input" :class="{ 'is-invalid': regForm.errors.email }" type="email" placeholder="E-posta Adresiniz*" autocomplete="email" @blur="regForm.touch('email')" />
      <p v-if="regForm.errors.email" class="auth__err">{{ regForm.errors.email }}</p>
      <div class="auth__pass">
        <label class="sr-only" for="reg-pass">Şifre</label>
        <input id="reg-pass" v-model="regForm.values.password" class="auth__input" :class="{ 'is-invalid': regForm.errors.password }" :type="showPass ? 'text' : 'password'" placeholder="Şifre" autocomplete="new-password" @blur="regForm.touch('password')" />
        <button type="button" class="auth__eye" :aria-label="showPass ? 'Şifreyi gizle' : 'Şifreyi göster'" @click="showPass = !showPass">
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" /><circle cx="12" cy="12" r="3" /><path v-if="!showPass" d="M3 3l18 18" /></svg>
        </button>
      </div>
      <ul class="auth__rules" aria-label="Şifre kuralları">
        <li :class="{ ok: passRules.length }">6 Karakter</li>
        <li :class="{ ok: passRules.letter }">1 Harf</li>
        <li :class="{ ok: passRules.digit }">1 Rakam</li>
      </ul>
      <p v-if="regForm.errors.password" class="auth__err">{{ regForm.errors.password }}</p>
      <label class="auth__consent"><input v-model="marketing" type="checkbox" /> <span>Kampanya ve duyurular için tarafıma ticari elektronik ileti gönderilmesine izin veriyorum. (İsteğe bağlı)</span></label>
      <label class="auth__consent"><input v-model="contract" type="checkbox" /> <span><RouterLink to="/sayfa/kullanim-kosullari" target="_blank">Üyelik Sözleşmesi</RouterLink>'ni okudum, onaylıyorum.</span></label>
      <label class="auth__consent"><input v-model="kvkk" type="checkbox" /> <span><RouterLink to="/sayfa/aydinlatma-metni" target="_blank">Üyelik Aydınlatma Metni</RouterLink>'ni okudum, anladım.</span></label>
      <button type="submit" class="auth__submit auth__submit--reg" :disabled="pending">{{ pending ? 'Kaydediliyor...' : 'Üye ol' }}</button>
    </form>

    <template v-if="!compact">
      <div class="auth__divider"><span>VEYA</span></div>
      <button type="button" class="auth__other" @click="notAvailable('Google ile giriş')">
        <span class="auth__g" aria-hidden="true">G</span>
        <span>Google ile {{ tabIs('login') ? 'giriş yap' : 'üye ol' }}</span>
      </button>
      <p class="auth__privacy"><RouterLink to="/sayfa/gizlilik-politikasi">Gizlilik Politikası</RouterLink></p>
    </template>
  </div>
</template>

<style scoped>
.auth__box { width: 342px; max-width: 100%; margin: 0 auto; }
.auth__tabs { display: flex; padding: 4px; background: #eef4fb; border-radius: 5px; }
.auth__tabs button { flex: 1; height: 44px; border: none; border-radius: 5px; background: none; font-family: inherit; font-size: 14px; font-weight: 600; color: var(--color-text); }
.auth__tabs .is-active { background: #fff; color: var(--color-primary); }
.auth__msg { margin-top: 14px; }
.auth__form { display: flex; flex-direction: column; gap: 8px; margin-top: 20px; }
.auth__input {
  width: 100%; height: 50px; padding: 0 14px; border: 2px solid #e6eaef; border-radius: 6px; background: #fff;
  font-family: inherit; font-size: 14px; color: #000; outline: none;
}
.auth__input::placeholder { color: #868f97; }
.auth__input:focus { border-color: var(--color-primary); }
.auth__input.is-invalid { border-color: #e20a14; }
.auth__err { margin: -4px 0 2px; font-size: 12px; color: #e20a14; }
.auth__two { display: flex; gap: 10px; }
.auth__two > div { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.auth__pass { position: relative; }
.auth__pass .auth__input { padding-right: 44px; }
.auth__eye { position: absolute; right: 14px; top: 15px; width: 20px; height: 20px; padding: 0; border: none; background: none; }
.auth__eye svg { fill: none; stroke: #000; stroke-width: 1.5; }
.auth__row { display: flex; justify-content: space-between; align-items: center; }
.auth__check { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #000; cursor: pointer; flex-direction: row-reverse; }
.auth__check input { accent-color: var(--color-primary); }
.auth__forgot { font-size: 12px; font-weight: 500; color: #e20a14; }
.auth__forgot:hover { text-decoration: underline; }
.auth__submit { height: 45px; margin-top: 101px; border: none; border-radius: 6px; background: var(--color-primary); font-family: inherit; font-size: 16px; font-weight: 500; color: #fff; }
.auth__submit--reg { margin-top: 40px; }
.auth__submit--compact { margin-top: 24px; }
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
.auth__other { width: 100%; height: 38px; margin-bottom: 10px; display: flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid #d0d5dd; border-radius: 6px; background: #fff; font-family: inherit; font-size: 13px; font-weight: 600; color: var(--color-text); }
.auth__other:hover { border-color: var(--color-primary); }
.auth__g { font-weight: 800; color: #4285f4; }
.auth__privacy { margin: 6px 0 0; text-align: center; font-size: 13px; font-weight: 500; }
.auth__privacy a:hover { text-decoration: underline; }
</style>
