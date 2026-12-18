<script setup lang="ts">
// Organizma: Giriş penceresi. Giriş yapmadan favoriye eklemek veya yorum yazmak isteyince açılır;
// giriş başarılı olunca pencere kapanır ve bekleyen iş (ör. favoriye ekleme) yapılır (ui.loginSucceeded).
import { ref, computed } from 'vue'
import ModalShell from '~/components/molecules/ModalShell.vue'
import AuthForm from './AuthForm.vue'
import { useUiStore } from '~/stores/ui'

const ui = useUiStore()
const tab = ref<'login' | 'register'>('login')
const open = computed(() => ui.modal === 'login')
</script>

<template>
  <ModalShell :open="open" title="Giriş Yap veya Üye Ol" :width="420" @close="ui.closeModal()">
    <AuthForm v-model:tab="tab" compact @done="ui.loginSucceeded()" />
  </ModalShell>
</template>
