<script setup lang="ts">
// Organizma: İletişim formu (İletişim sayfasında). Doğrulamalı: ad, e-posta, konu, mesaj.
// Ders projesi: mesaj hiçbir yere gönderilmez, sadece başarı mesajı gösterilir (kişisel veri saklanmaz).
import { ref } from 'vue'
import FormField from '~/components/molecules/FormField.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseSelect from '~/components/atoms/BaseSelect.vue'
import BaseTextarea from '~/components/atoms/BaseTextarea.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import { rules, useFormValidation } from '~/composables/useFormValidation'

const form = useFormValidation(
  { name: '', email: '', topic: '', message: '' },
  {
    name: [rules.required('Adınızı yazın.'), rules.name()],
    email: [rules.required('E-posta adresinizi yazın.'), rules.email()],
    topic: [rules.required('Konu seçin.')],
    message: [rules.required('Mesajınızı yazın.'), rules.minLength(20, 'Mesaj en az 20 karakter olmalı.'), rules.maxLength(1000)]
  }
)
const topics = [
  { value: 'order', label: 'Siparişim hakkında' },
  { value: 'return', label: 'İade / değişim' },
  { value: 'product', label: 'Ürün bilgisi' },
  { value: 'other', label: 'Diğer' }
]
const sent = ref(false)
function submit () {
  if (!form.validate()) return
  sent.value = true
  form.reset()
}
</script>

<template>
  <section class="contact" aria-labelledby="contact-title">
    <h2 id="contact-title">Bize Yazın</h2>
    <BaseAlert v-if="sent" type="success">Mesajınız alındı, en kısa sürede dönüş yapacağız. (Demo: mesaj kaydedilmez.)</BaseAlert>
    <form class="contact__form" novalidate @submit.prevent="submit">
      <div class="contact__row">
        <FormField id="ct-name" label="Ad Soyad" :error="form.errors.name" required>
          <BaseInput id="ct-name" v-model="form.values.name" autocomplete="name" :invalid="!!form.errors.name" @blur="form.touch('name')" />
        </FormField>
        <FormField id="ct-email" label="E-posta" :error="form.errors.email" required>
          <BaseInput id="ct-email" v-model="form.values.email" type="email" autocomplete="email" :invalid="!!form.errors.email" @blur="form.touch('email')" />
        </FormField>
      </div>
      <FormField id="ct-topic" label="Konu" :error="form.errors.topic" required>
        <BaseSelect id="ct-topic" v-model="form.values.topic" :options="topics" placeholder="Seçiniz" :invalid="!!form.errors.topic" />
      </FormField>
      <FormField id="ct-message" label="Mesajınız" :error="form.errors.message" required>
        <BaseTextarea id="ct-message" v-model="form.values.message" :rows="5" :invalid="!!form.errors.message" @blur="form.touch('message')" />
      </FormField>
      <BaseButton type="submit">Gönder</BaseButton>
    </form>
  </section>
</template>

<style scoped>
.contact { max-width: 720px; margin-top: 30px; padding: 24px; border: 1px solid #e6eaef; border-radius: 12px; }
.contact h2 { margin: 0 0 14px; font-size: 20px; color: var(--color-text); }
.contact__form { display: grid; gap: 14px; }
.contact__row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
@media (max-width: 600px) { .contact__row { grid-template-columns: 1fr; } }
</style>
