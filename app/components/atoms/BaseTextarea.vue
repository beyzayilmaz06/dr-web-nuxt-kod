<script setup lang="ts">
// Atom: Çok satırlı yazı kutusu (yorum, adres satırı). v-model ile kullanılır.
withDefaults(defineProps<{ id?: string; placeholder?: string; rows?: number; maxlength?: number; invalid?: boolean }>(), {
  id: undefined, placeholder: '', rows: 4, maxlength: 1000, invalid: false
})
const model = defineModel<string>({ default: '' })
defineEmits<{ blur: [] }>()
</script>

<template>
  <textarea
    :id="id" v-model="model" class="textarea" :class="{ 'is-invalid': invalid }" :rows="rows"
    :maxlength="maxlength" :placeholder="placeholder" :aria-invalid="invalid" @blur="$emit('blur')"
  ></textarea>
</template>

<style scoped>
.textarea {
  width: 100%; padding: 10px 14px; border: 1px solid var(--color-border); border-radius: var(--radius);
  font-family: inherit; font-size: 14px; line-height: 1.5; resize: vertical; outline: none;
}
.textarea:focus { border-color: var(--color-primary); }
.textarea.is-invalid { border-color: var(--color-accent); background: #fff7f7; }
</style>
