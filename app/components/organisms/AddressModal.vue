<script setup lang="ts">
// Organizma: Adres ekle / düzenle penceresi. Adreslerim sayfası ve ödeme adımı 1 açar.
// Form doğrulama: useFormValidation (ad, soyad, telefon, il, ilçe, adres zorunlu; posta kodu 5 hane).
// Kaydedince account store -> Firestore "addresses" koleksiyonu.
import { ref, computed, watch } from 'vue'
import ModalShell from '~/components/molecules/ModalShell.vue'
import FormField from '~/components/molecules/FormField.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseSelect from '~/components/atoms/BaseSelect.vue'
import BaseTextarea from '~/components/atoms/BaseTextarea.vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import { rules, useFormValidation } from '~/composables/useFormValidation'
import { useToast } from '~/composables/useToast'
import { useUiStore } from '~/stores/ui'
import { useAccountStore } from '~/stores/account'

const ui = useUiStore()
const account = useAccountStore()
const toast = useToast()
const open = computed(() => ui.modal === 'address')
const editing = computed(() => ui.editingAddress)

const CITIES = ['Adana', 'Ankara', 'Antalya', 'Bursa', 'Diyarbakır', 'Erzurum', 'Eskişehir', 'Gaziantep', 'İstanbul', 'İzmir', 'Kayseri', 'Kocaeli', 'Konya', 'Mersin', 'Muğla', 'Samsun', 'Trabzon']
const cityOptions = CITIES.map((c) => ({ value: c, label: c }))

const form = useFormValidation(
  { title: '', name: '', surname: '', phone: '', city: '', district: '', line: '', postalCode: '' },
  {
    title: [rules.required('Adres başlığı girin (Ev, İş ...).'), rules.maxLength(30)],
    name: [rules.required('Ad zorunludur.'), rules.name()],
    surname: [rules.required('Soyad zorunludur.'), rules.name()],
    phone: [rules.required('Telefon zorunludur.'), rules.phone()],
    city: [rules.required('İl seçin.')],
    district: [rules.required('İlçe zorunludur.')],
    line: [rules.required('Açık adres zorunludur.'), rules.minLength(10, 'Açık adres en az 10 karakter olmalı.')],
    postalCode: [rules.postalCode()]
  }
)
const isDefault = ref(false)
const saving = ref(false)
const error = ref('')

// Pencere açılınca: düzenleme ise adresin bilgileri, yeni ise boş form
watch(open, (o) => {
  if (!o) return
  error.value = ''
  const a = editing.value
  form.reset(a ? { title: a.title, name: a.name, surname: a.surname, phone: a.phone, city: a.city, district: a.district, line: a.line, postalCode: a.postalCode } : {})
  isDefault.value = a ? a.isDefault : account.addresses.length === 0
})

async function save () {
  if (!form.validate()) return
  saving.value = true
  error.value = ''
  try {
    await account.saveAddress({ ...form.values, isDefault: isDefault.value }, editing.value?.id)
    toast.success(editing.value ? 'Adres güncellendi.' : 'Adres eklendi.')
    ui.closeModal()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Adres kaydedilemedi.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <ModalShell :open="open" :title="editing ? 'Adresi Düzenle' : 'Yeni Adres Ekle'" :width="560" @close="ui.closeModal()">
    <form novalidate @submit.prevent="save">
      <BaseAlert v-if="error" type="error" class="addr-form__alert">{{ error }}</BaseAlert>
      <FormField id="a-title" label="Adres Başlığı" required :error="form.errors.title">
        <BaseInput id="a-title" v-model="form.values.title" placeholder="Ev, İş ..." :invalid="!!form.errors.title" @blur="form.touch('title')" />
      </FormField>
      <div class="addr-form__two">
        <FormField id="a-name" label="Ad" required :error="form.errors.name">
          <BaseInput id="a-name" v-model="form.values.name" autocomplete="given-name" :invalid="!!form.errors.name" @blur="form.touch('name')" />
        </FormField>
        <FormField id="a-surname" label="Soyad" required :error="form.errors.surname">
          <BaseInput id="a-surname" v-model="form.values.surname" autocomplete="family-name" :invalid="!!form.errors.surname" @blur="form.touch('surname')" />
        </FormField>
      </div>
      <FormField id="a-phone" label="Cep Telefonu" required :error="form.errors.phone" hint="05XX XXX XX XX">
        <BaseInput id="a-phone" v-model="form.values.phone" type="tel" inputmode="tel" autocomplete="tel" :maxlength="14" :invalid="!!form.errors.phone" @blur="form.touch('phone')" />
      </FormField>
      <div class="addr-form__two">
        <FormField id="a-city" label="İl" required :error="form.errors.city">
          <BaseSelect id="a-city" v-model="form.values.city" :options="cityOptions" placeholder="İl seçin" :invalid="!!form.errors.city" />
        </FormField>
        <FormField id="a-district" label="İlçe" required :error="form.errors.district">
          <BaseInput id="a-district" v-model="form.values.district" :invalid="!!form.errors.district" @blur="form.touch('district')" />
        </FormField>
      </div>
      <FormField id="a-line" label="Açık Adres" required :error="form.errors.line">
        <BaseTextarea id="a-line" v-model="form.values.line" :rows="3" :maxlength="250" placeholder="Mahalle, sokak, bina no, daire" :invalid="!!form.errors.line" @blur="form.touch('line')" />
      </FormField>
      <FormField id="a-postal" label="Posta Kodu" :error="form.errors.postalCode">
        <BaseInput id="a-postal" v-model="form.values.postalCode" inputmode="numeric" :maxlength="5" :invalid="!!form.errors.postalCode" @blur="form.touch('postalCode')" />
      </FormField>
      <BaseCheckbox :checked="isDefault" @change="isDefault = $event">Varsayılan adresim olarak kaydet</BaseCheckbox>
      <div class="addr-form__btns">
        <BaseButton variant="outline" @click="ui.closeModal()">Vazgeç</BaseButton>
        <BaseButton type="submit" :loading="saving">Kaydet</BaseButton>
      </div>
    </form>
  </ModalShell>
</template>

<style scoped>
.addr-form__alert { margin-bottom: 14px; }
.addr-form__two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.addr-form__btns { display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px; }
@media (max-width: 520px) { .addr-form__two { grid-template-columns: 1fr; gap: 0; } }
</style>
