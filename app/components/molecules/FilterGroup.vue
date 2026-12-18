<script setup>
// Molekül: Sol paneldeki filtre kutusu (başlık + içerik).
// Gerçek site: başlık 16px/600, sağda lacivert dolu üçgen (açıkken yukarı bakar),
// kutu üst-alt 15px boşluk. İsteğe bağlı "... Ara" arama kutusu (açık mavi zemin).
import { ref } from 'vue'
const props = defineProps({
  title: { type: String, required: true },
  searchPlaceholder: { type: String, default: '' }, // doluysa arama kutusu çıkar
  collapsible: { type: Boolean, default: true },
  scroll: { type: Boolean, default: true }          // içerik en fazla 180px, kırmızı ince kaydırma çubuğu
})
const search = defineModel('search', { default: '' })
const open = ref(true)
const toggle = () => { if (props.collapsible) open.value = !open.value }
</script>

<template>
  <div class="fg">
    <component :is="collapsible ? 'button' : 'h2'" class="fg__head" @click="toggle">
      <span>{{ title }}</span>
      <svg v-if="collapsible" class="fg__arrow" :class="{ 'is-open': open }" viewBox="0 0 55 32" width="11" height="7" aria-hidden="true">
        <path fill="currentColor" d="M54.9 4.4 27.4 30.6 0 4.4z" />
      </svg>
    </component>
    <div v-show="open" class="fg__content">
      <div v-if="searchPlaceholder" class="fg__search">
        <input ref="searchInput" v-model="search" type="text" :placeholder="searchPlaceholder" />
        <button type="button" aria-label="Ara" @click="$refs.searchInput.focus()">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/></svg>
        </button>
      </div>
      <div class="fg__body" :class="{ 'fg__body--scroll': scroll }"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.fg { padding: 15px 0; }
.fg__head {
  width: 100%; display: flex; justify-content: space-between; align-items: center;
  margin: 0 0 15px; padding: 0; border: none; background: none;
  font-family: inherit; font-size: 16px; font-weight: 600; line-height: 24px; color: var(--color-text); text-align: left;
}
.fg__arrow { color: var(--color-primary); margin-right: 4px; transition: transform .2s; }
.fg__arrow.is-open { transform: rotate(180deg); }
.fg__search { display: flex; margin-bottom: 15px; }
.fg__search input {
  flex: 1; min-width: 0; height: 42px; padding: 1px 10px;
  border: none; border-radius: 6px 0 0 6px; background: #f3f6fa;
  font-family: inherit; font-size: 14px; color: #000; outline: none;
}
.fg__search input::placeholder { color: var(--color-primary); }
.fg__search button {
  width: 42px; height: 42px; border: none; border-radius: 0 6px 6px 0;
  background: #f3f6fa; color: var(--color-primary);
  display: flex; align-items: center; justify-content: center;
}
.fg__body--scroll { max-height: 180px; overflow-y: auto; padding-right: 8px; }
/* Gerçek sitedeki ince kırmızı kaydırma çubuğu */
.fg__body--scroll::-webkit-scrollbar { width: 3px; }
.fg__body--scroll::-webkit-scrollbar-track { background: #e6eaef; }
.fg__body--scroll::-webkit-scrollbar-thumb { background: var(--color-accent); }
.fg__body--scroll { scrollbar-width: thin; scrollbar-color: var(--color-accent) #e6eaef; }
</style>
