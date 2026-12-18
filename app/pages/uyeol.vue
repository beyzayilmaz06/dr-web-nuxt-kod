<script setup lang="ts">
// SAYFA: Üye Ol (/uyeol). Render: CSR. Layout: auth. Middleware: guest.
// Form: AuthForm organizmasının "Üye Ol" sekmesi (ad, soyad, e-posta, şifre kuralları, sözleşme onayı).
// Kayıt Firebase Authentication ile; profil Firestore "users/{uid}" belgesine yazılır.
import { ref, watch } from 'vue'
import AuthForm from '~/components/organisms/AuthForm.vue'
import { safeRedirect } from '~/utils/errors'

definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({ title: 'Üye Ol', description: 'Ücretsiz üye olun, siparişlerinizi ve favorilerinizi takip edin.', robots: 'noindex' })

const route = useRoute()
const tab = ref<'login' | 'register'>('register')
// "Giriş Yap" sekmesine tıklanırsa giriş sayfasına geç (adres de değişsin)
watch(tab, (t) => { if (t === 'login') void navigateTo({ path: '/login', query: route.query }) })
const done = () => navigateTo(safeRedirect(route.query.yonlendir))
</script>

<template>
  <AuthForm v-model:tab="tab" @done="done" />
</template>
