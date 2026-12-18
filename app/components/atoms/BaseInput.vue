<script setup>
// Atom: Yazı kutusu. v-model ile kullanılabilir.
defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  type: { type: String, default: 'text' }
})
defineEmits(['update:modelValue'])
</script>

<template>
  <input
    class="input"
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    @input="$emit('update:modelValue', $event.target.value)"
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
</style>
