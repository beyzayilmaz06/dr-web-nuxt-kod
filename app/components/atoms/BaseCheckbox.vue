<script setup>
// Atom: D&R tarzı onay kutusu. 18px beyaz kare, 1px #85a3c7 çerçeve, 5px köşe;
// seçilince lacivert dolar ve beyaz tik çıkar. type="radio" ile yuvarlak olur.
defineProps({
  checked: { type: Boolean, default: false },
  type: { type: String, default: 'checkbox' },
  count: { type: [Number, String], default: null }
})
defineEmits(['change'])
</script>

<template>
  <label class="cb" :class="{ 'cb--radio': type === 'radio' }">
    <input :type="type" :checked="checked" @change="$emit('change', $event.target.checked)" />
    <span class="cb__text"><slot /></span>
    <small v-if="count !== null" class="cb__count">({{ count }})</small>
  </label>
</template>

<style scoped>
.cb { display: flex; align-items: center; margin: 0 0 15px; font-size: 14px; line-height: 21px; color: var(--color-text); cursor: pointer; }
.cb input { position: absolute; opacity: 0; pointer-events: none; }
.cb__text { position: relative; display: block; padding: 0 10px 0 28px; font-weight: 500; }
.cb__text::before {
  content: ''; position: absolute; left: 0; top: 1px; width: 18px; height: 18px;
  background: #fff; border: 1px solid #85a3c7; border-radius: 5px; box-sizing: border-box;
}
.cb--radio .cb__text::before { border-radius: 50%; }
.cb input:checked + .cb__text::before { background: var(--color-primary); border-color: var(--color-primary); }
.cb input:checked + .cb__text::after {
  content: ''; position: absolute; left: 6px; top: 4px; width: 6px; height: 10px;
  border: solid #fff; border-width: 0 2px 2px 0; transform: rotate(45deg);
}
.cb--radio input:checked + .cb__text::after { left: 5px; top: 6px; width: 8px; height: 8px; border: none; border-radius: 50%; background: #fff; transform: none; }
.cb:hover .cb__text::before { border-color: var(--color-primary); }
.cb__count { flex-shrink: 0; font-size: 12px; line-height: 18px; }
</style>
