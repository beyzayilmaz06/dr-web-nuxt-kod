<script setup lang="ts">
// SAYFA: Adreslerim (/hesabim/adreslerim). Ekle/düzenle AddressModal ile (ui store açar), sil onaylı.
// Veri: Firestore "addresses" koleksiyonu (uid alanı = kullanıcı).
import { ref, onMounted } from 'vue'
import type { Address } from '#types'
import AddressCard from '~/components/molecules/AddressCard.vue'
import ModalShell from '~/components/molecules/ModalShell.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import { useAccountStore } from '~/stores/account'
import { useUiStore } from '~/stores/ui'
import { useToast } from '~/composables/useToast'

useSeoMeta({ title: 'Adreslerim' })

const account = useAccountStore()
const ui = useUiStore()
const toast = useToast()
const loading = ref(true)
const error = ref('')
onMounted(async () => {
  try { await account.loadAddresses() } catch { error.value = 'Adresler yüklenemedi.' } finally { loading.value = false }
})

const toDelete = ref<Address | null>(null)
async function confirmDelete () {
  if (!toDelete.value) return
  try {
    await account.deleteAddress(toDelete.value.id)
    toast.info('Adres silindi.')
  } catch {
    toast.error('Adres silinemedi.')
  }
  toDelete.value = null
}
</script>

<template>
  <div class="addresses">
    <header class="addresses__head">
      <h1>Adreslerim</h1>
      <BaseButton size="sm" @click="ui.openAddress()">+ Yeni Adres Ekle</BaseButton>
    </header>
    <div v-if="loading" class="addresses__state"><BaseSpinner /> Yükleniyor...</div>
    <BaseAlert v-else-if="error" type="error">{{ error }}</BaseAlert>
    <p v-else-if="!account.addresses.length" class="addresses__empty">Kayıtlı adresiniz yok. Siparişlerinizin gönderileceği adresi ekleyin.</p>
    <div v-else class="addresses__grid">
      <AddressCard v-for="a in account.addresses" :key="a.id" :address="a" @edit="ui.openAddress($event)" @remove="toDelete = $event" />
    </div>

    <ModalShell :open="!!toDelete" title="Adresi Sil" :width="420" @close="toDelete = null">
      <p>"{{ toDelete?.title }}" adresi silinecek. Emin misiniz?</p>
      <div class="addresses__confirm">
        <BaseButton variant="outline" @click="toDelete = null">Vazgeç</BaseButton>
        <BaseButton variant="danger" @click="confirmDelete">Sil</BaseButton>
      </div>
    </ModalShell>
  </div>
</template>

<style scoped>
.addresses__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.addresses__head h1 { margin: 0; font-size: 22px; color: var(--color-text); }
.addresses__state { display: flex; gap: 10px; padding: 30px 0; color: #5e6a75; }
.addresses__empty { padding: 30px; border-radius: 12px; background: #f3f6fa; color: #5e6a75; text-align: center; }
.addresses__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
.addresses__confirm { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
</style>
