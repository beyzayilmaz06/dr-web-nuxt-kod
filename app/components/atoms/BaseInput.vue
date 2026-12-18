<script setup lang="ts">
// Atom: Yazı kutusu. v-model ile kullanılır (defineModel). invalid iken kırmızı çerçeve.
withDefaults(defineProps<{
  id?: string
  type?: 'text' | 'email' | 'password' | 'tel' | 'number' | 'search'
  placeholder?: string
  invalid?: boolean
  autocomplete?: string
  maxlength?: number
  inputmode?: 'text' | 'numeric' | 'email' | 'tel'
}>(), { id: undefined, type: 'text', placeholder: '', invalid: false, autocomplete: undefined, maxlength: undefined, inputmode: undefined })
const model = defineModel<string>({ default: '' })
defineEmits<{ blur: [] }>()
</script>

<template>
  <input
    :id="id"
    v-model="model"
    class="input"
    :class="{ 'is-invalid': invalid }"
    :type="type"
    :placeholder="placeholder"
    :autocomplete="autocomplete"
    :maxlength="maxlength"
    :inputmode="inputmode"
    :aria-invalid="invalid"
    @blur="$emit('blur')"
  />
</template>

<style scoped>
.input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  font-family: inherit;
  font-size: var(--font-size-md);
  outline: none;
}
.input:focus { border-color: var(--color-primary); }
.input.is-invalid { border-color: var(--color-accent); background: #fff7f7; }
</style>
