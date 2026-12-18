<script setup lang="ts">
// SAYFA: Giriş Yap (/login). Render: CSR. Layout: auth. Middleware: guest (giriş yapmışsa Hesabım'a gider).
// Form: AuthForm organizması (e-posta + şifre doğrulamalı). Giriş Firebase Authentication ile
// (anahtar yoksa demo modu: demo@ornek.com / Demo1234).
import { ref } from 'vue'
import AuthForm from '~/components/organisms/AuthForm.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import { useAuthStore } from '~/stores/auth'
import { safeRedirect } from '~/utils/errors'

definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({ title: 'Giriş Yap', description: 'Hesabınıza giriş yapın.', robots: 'noindex' })

const route = useRoute()
const auth = useAuthStore()
const tab = ref<'login' | 'register'>('login')
const done = () => navigateTo(safeRedirect(route.query.yonlendir))
</script>

<template>
  <div class="auth-page">
    <BaseAlert v-if="auth.mode === 'local'" type="info" class="auth-page__demo">
      Demo modu: Firebase ayarları girilmediği için hesaplar bu tarayıcıda tutulur. Deneme hesabı: <b>demo@ornek.com</b> / <b>Demo1234</b>
    </BaseAlert>
    <AuthForm v-model:tab="tab" @done="done" />
  </div>
</template>

<style scoped>
.auth-page { display: grid; gap: 16px; justify-items: center; width: 100%; max-width: 420px; }
.auth-page__demo { width: 100%; font-size: 13px; }
</style>
