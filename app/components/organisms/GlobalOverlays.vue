<script setup lang="ts">
// Organizma: Her sayfada hazır bekleyen pencere ve çekmeceler. Layout'lar bunu bir kez koyar;
// hangisinin açık olduğunu ui store belirler (ui.modal / ui.drawer). Sayfa değişince hepsi kapanır.
import { watch } from 'vue'
import MiniCartDrawer from './MiniCartDrawer.vue'
import MobileMenuDrawer from './MobileMenuDrawer.vue'
import LoginModal from './LoginModal.vue'
import AddressModal from './AddressModal.vue'
import QuickViewModal from './QuickViewModal.vue'
import ToastStack from './ToastStack.vue'
import SiteOverlays from './SiteOverlays.vue'
import { useUiStore } from '~/stores/ui'

const ui = useUiStore()
const route = useRoute()
watch(() => route.fullPath, () => { ui.closeDrawer(); if (ui.modal !== 'login') ui.closeModal() })
</script>

<template>
  <ClientOnly>
    <MiniCartDrawer />
    <MobileMenuDrawer />
    <LoginModal />
    <AddressModal />
    <QuickViewModal />
    <ToastStack />
    <SiteOverlays />
  </ClientOnly>
</template>
