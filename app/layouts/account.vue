<script setup lang="ts">
// LAYOUT "account": Hesabım sayfaları. Mağaza kabuğunu (default layout) kullanır,
// içine solda hesap menüsü (AccountSidebar), sağda alt sayfa (<slot />) koyar.
import DefaultLayout from './default.vue'
import AccountSidebar from '~/components/organisms/AccountSidebar.vue'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import { useAuthStore } from '~/stores/auth'
import { useToast } from '~/composables/useToast'

const auth = useAuthStore()
const toast = useToast()

async function logout () {
  await auth.logout()
  toast.info('Çıkış yapıldı.')
  await navigateTo('/')
}
</script>

<template>
  <DefaultLayout>
    <div class="container acc-layout">
      <Breadcrumb :items="[{ label: 'Ana sayfa', to: '/' }, { label: 'Hesabım' }]" />
      <div class="acc-layout__row">
        <AccountSidebar :name="auth.fullName" :email="auth.user?.email ?? ''" @logout="logout" />
        <section class="acc-layout__content">
          <slot />
        </section>
      </div>
    </div>
  </DefaultLayout>
</template>

<style scoped>
.acc-layout { padding-bottom: 60px; }
.acc-layout__row { display: flex; gap: 30px; align-items: flex-start; margin-top: 10px; }
.acc-layout__content { flex: 1; min-width: 0; }
@media (max-width: 900px) { .acc-layout__row { flex-direction: column; } }
</style>
