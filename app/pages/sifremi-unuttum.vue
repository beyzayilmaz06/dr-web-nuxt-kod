<script setup lang="ts">
// SAYFA: Şifre sıfırlama (/sifremi-unuttum). Render: CSR. Layout: auth. Middleware: guest.
// Firebase sendPasswordResetEmail ile sıfırlama bağlantısı gönderilir (demo modunda sadece bilgi mesajı).
// Güvenlik: e-posta kayıtlı olsun olmasın aynı mesaj gösterilir (kimin üye olduğu anlaşılmasın).
import { ref } from 'vue'
import FormField from '~/components/molecules/FormField.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import { useAuth } from '~/composables/useAuth'
import { rules, useFormValidation } from '~/composables/useFormValidation'

definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({ title: 'Şifremi Unuttum', robots: 'noindex' })

const { resetPassword, pending, error } = useAuth()
const form = useFormValidation({ email: '' }, { email: [rules.required('E-posta adresinizi girin.'), rules.email()] })
const sent = ref(false)

async function submit () {
  if (!form.validate()) return
  if (await resetPassword(form.values.email.trim())) sent.value = true
}
</script>

<template>
  <section class="reset">
    <h1>Şifremi Unuttum</h1>
    <template v-if="sent">
      <BaseAlert type="success">
        Bu e-posta adresi kayıtlıysa şifre sıfırlama bağlantısı gönderildi. Gelen kutunuzu (ve gereksiz klasörünü) kontrol edin.
      </BaseAlert>
      <NuxtLink to="/login" class="reset__link">‹ Giriş sayfasına dön</NuxtLink>
    </template>
    <form v-else novalidate @submit.prevent="submit">
      <p>Üye olurken kullandığınız e-posta adresini yazın, size şifre sıfırlama bağlantısı gönderelim.</p>
      <BaseAlert v-if="error" type="error">{{ error }}</BaseAlert>
      <FormField id="reset-email" label="E-posta" :error="form.errors.email" required>
        <BaseInput id="reset-email" v-model="form.values.email" type="email" autocomplete="email" :invalid="!!form.errors.email" @blur="form.touch('email')" />
      </FormField>
      <BaseButton type="submit" block :loading="pending">Bağlantı Gönder</BaseButton>
      <NuxtLink to="/login" class="reset__link">‹ Giriş sayfasına dön</NuxtLink>
    </form>
  </section>
</template>

<style scoped>
.reset { width: 100%; max-width: 400px; padding: 28px; border-radius: 12px; background: #fff; box-shadow: 0 2px 12px rgb(0 0 0 / .06); }
.reset h1 { margin: 0 0 12px; font-size: 22px; color: var(--color-text); }
.reset p { margin: 0 0 6px; font-size: 14px; color: #5e6a75; }
.reset form { display: grid; gap: 14px; }
.reset__link { display: inline-block; margin-top: 10px; font-size: 14px; color: var(--color-primary); }
</style>
