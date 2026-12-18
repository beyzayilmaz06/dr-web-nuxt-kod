<script setup>
import { ref, computed, watch } from 'vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'

// Molekül: Arama çubuğu. Ölçüler: 43px yükseklik, #f7f8f9 zemin,
// 1px #e6eaef çerçeve, 6px köşe; sağda içinde lacivert yuvarlak arama butonu.
// Veriyi kendisi ÇEKMEZ: yazılan kelimeyi "type" olayıyla yukarı bildirir, üst bileşen (layout)
// store üzerinden API'den önerileri alıp "suggestions" prop'u ile geri verir.
const props = defineProps({
  placeholder: { type: String, default: 'Ürün, kategori veya marka arayın.' },
  suggestions: { type: Array, default: () => [] }, // [{ id, title, author, publisher }]
  query: { type: String, default: '' } // arama sayfasındaysa aranan kelime kutuda görünsün
})
const emit = defineEmits(['search', 'type'])
const text = ref(props.query)
const focused = ref(false)
const active = ref(-1) // klavye ile seçili öneri

watch(() => props.query, (q) => { text.value = q })
// Her harf yazılışında yukarıya bildir (üst bileşen 2 harften sonra API'ye sorar)
watch(text, (q) => emit('type', q))

const shown = computed(() => (text.value.trim().length >= 2 ? props.suggestions : []))
const open = computed(() => focused.value && shown.value.length > 0)

const submit = () => {
  if (active.value >= 0 && shown.value[active.value]) return
  const q = text.value.trim()
  if (q) { emit('search', q); focused.value = false }
}
const move = (d) => {
  const n = shown.value.length
  if (n) active.value = (active.value + d + n) % n
}
const onBlur = () => setTimeout(() => { focused.value = false; active.value = -1 }, 150)
</script>

<template>
  <form class="search" role="search" @submit.prevent="submit">
    <input
      v-model="text" class="search__input" type="text" :placeholder="placeholder" autocomplete="off"
      @focus="focused = true" @blur="onBlur" @input="active = -1"
      @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.esc="focused = false"
      @keydown.enter="active >= 0 && shown[active] && ($router.push(`/urun/${shown[active].id}`), focused = false)"
    />
    <button type="submit" class="search__btn" aria-label="Ara">
      <BaseIcon name="search" :size="16" />
    </button>

    <ul v-if="open" class="search__list">
      <li v-for="(p, i) in shown" :key="p.id">
        <RouterLink :to="`/urun/${p.id}`" :class="{ 'is-active': i === active }" @click="focused = false">
          <span class="search__title">{{ p.title }}</span>
          <span class="search__sub">{{ p.author || p.publisher }}</span>
        </RouterLink>
      </li>
      <li><button type="submit" class="search__all">"{{ text }}" için tüm sonuçları gör</button></li>
    </ul>
  </form>
</template>

<style scoped>
.search { position: relative; width: 100%; }
.search__input {
  width: 100%; height: 43px;
  padding: 10px 48px 10px 8px;
  background: var(--color-input-bg);
  border: 1px solid var(--color-input-border);
  border-radius: 6px;
  font-family: inherit; font-size: 14px; line-height: 21px; color: #000;
  outline: none;
}
.search__input::placeholder { color: #8b8b8b; }
.search__input:focus { border-color: var(--color-primary); background: #fff; }
.search__btn {
  position: absolute; top: 6px; right: 6px;
  width: 31px; height: 31px;
  border: none; border-radius: 50%;
  background: var(--color-primary); color: #fff;
  display: flex; align-items: center; justify-content: center;
}
.search__list {
  position: absolute; top: 47px; left: 0; right: 0; z-index: 90;
  margin: 0; padding: 6px 0; list-style: none;
  background: #fff; border: 1px solid var(--color-input-border); border-radius: 6px;
  box-shadow: 0 8px 20px rgba(7, 21, 45, .12);
}
.search__list a { display: flex; flex-direction: column; padding: 7px 12px; }
.search__list a:hover, .search__list a.is-active { background: #f3f6fa; }
.search__title { font-size: 14px; color: var(--color-text); }
.search__sub { font-size: 12px; color: #5e6a75; }
.search__all { width: 100%; padding: 9px 12px; border: none; border-top: 1px solid #e9e9f4; background: none; text-align: left; font-family: inherit; font-size: 13px; font-weight: 600; color: var(--color-primary); }
</style>
