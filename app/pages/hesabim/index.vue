<script setup lang="ts">
// SAYFA: Kullanıcı Bilgilerim (/hesabim). Profil formu (doğrulamalı) -> Firestore "users/{uid}".
// Counter store örneği: bu oturumda gezilen sayfa sayısı.
import { ref, watch } from 'vue'
import type { UserProfile } from '#types'
import FormField from '~/components/molecules/FormField.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseSelect from '~/components/atoms/BaseSelect.vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import { useAuthStore } from '~/stores/auth'
import { useCounterStore } from '~/stores/counter'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'
import { useToast } from '~/composables/useToast'
import { rules, useFormValidation } from '~/composables/useFormValidation'

useSeoMeta({ title: 'Kullanıcı Bilgilerim' })

const auth = useAuthStore()
const counter = useCounterStore()
const cart = useCartStore()
const favorites = useFavoritesStore()
const toast = useToast()

const form = useFormValidation(
  { name: '', surname: '', phone: '', birthDate: '', gender: '' },
  {
    name: [rules.required('Ad zorunludur.'), rules.name()],
    surname: [rules.required('Soyad zorunludur.'), rules.name()],
    phone: [(v) => (!v || rules.phone()(v))]
  }
)
const marketing = ref(false)
watch(() => auth.profile, (p) => {
  if (!p) return
  form.reset({ name: p.name, surname: p.surname, phone: p.phone, birthDate: p.birthDate, gender: p.gender })
  marketing.value = p.marketing
}, { immediate: true })

const genders = [{ value: 'female', label: 'Kadın' }, { value: 'male', label: 'Erkek' }, { value: 'other', label: 'Belirtmek istemiyorum' }]
const saving = ref(false)
const error = ref('')
async function save () {
  if (!form.validate()) return
  saving.value = true
  error.value = ''
  try {
    await auth.updateProfile({ ...form.values, gender: form.values.gender as UserProfile['gender'], marketing: marketing.value })
    toast.success('Bilgileriniz güncellendi.')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Kaydedilemedi.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="profile">
    <h1>Kullanıcı Bilgilerim</h1>
    <ul class="profile__stats">
      <li><b>{{ cart.count }}</b> ürün sepette</li>
      <li><b>{{ favorites.count }}</b> favori</li>
      <li><b>{{ counter.count }}</b> sayfa gezildi (bu oturum)</li>
    </ul>

    <form class="profile__form" novalidate @submit.prevent="save">
      <BaseAlert v-if="error" type="error">{{ error }}</BaseAlert>
      <div class="profile__row">
        <FormField id="pf-name" label="Ad" :error="form.errors.name" required>
          <BaseInput id="pf-name" v-model="form.values.name" autocomplete="given-name" :invalid="!!form.errors.name" @blur="form.touch('name')" />
        </FormField>
        <FormField id="pf-surname" label="Soyad" :error="form.errors.surname" required>
          <BaseInput id="pf-surname" v-model="form.values.surname" autocomplete="family-name" :invalid="!!form.errors.surname" @blur="form.touch('surname')" />
        </FormField>
      </div>
      <FormField id="pf-email" label="E-posta" hint="E-posta adresi değiştirilemez.">
        <BaseInput id="pf-email" :model-value="auth.user?.email ?? ''" type="email" disabled />
      </FormField>
      <div class="profile__row">
        <FormField id="pf-phone" label="Cep Telefonu" :error="form.errors.phone">
          <BaseInput id="pf-phone" v-model="form.values.phone" type="tel" autocomplete="tel" placeholder="05XX XXX XX XX" :invalid="!!form.errors.phone" @blur="form.touch('phone')" />
        </FormField>
        <FormField id="pf-birth" label="Doğum Tarihi">
          <BaseInput id="pf-birth" v-model="form.values.birthDate" placeholder="GG.AA.YYYY" />
        </FormField>
      </div>
      <FormField id="pf-gender" label="Cinsiyet">
        <BaseSelect id="pf-gender" v-model="form.values.gender" :options="genders" placeholder="Seçiniz" />
      </FormField>
      <BaseCheckbox :checked="marketing" @change="marketing = $event">Kampanya ve duyurulardan e-posta ile haberdar olmak istiyorum.</BaseCheckbox>
      <BaseButton type="submit" :loading="saving">Kaydet</BaseButton>
    </form>
  </div>
</template>

<style scoped>
.profile h1 { margin: 0 0 16px; font-size: 22px; color: var(--color-text); }
.profile__stats { display: flex; flex-wrap: wrap; gap: 12px; margin: 0 0 24px; padding: 0; list-style: none; }
.profile__stats li { padding: 10px 16px; border-radius: 10px; background: #f3f6fa; font-size: 14px; }
.profile__stats b { color: var(--color-primary); }
.profile__form { display: grid; gap: 14px; max-width: 640px; }
.profile__row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
@media (max-width: 600px) { .profile__row { grid-template-columns: 1fr; } }
</style>
