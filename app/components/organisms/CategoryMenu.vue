<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from '#imports'
import NavItem from '@/components/molecules/NavItem.vue'
import MegaMenuPanel from '@/components/molecules/MegaMenuPanel.vue'

// Organizma: Kategori menüsü + açılır mega menü.
// Masaüstünde üzerine gelince, her ekranda TIKLAYINCA açılır.
// Dışarı tıklayınca veya Esc'ye basınca kapanır.
defineProps({
  categories: { type: Array, required: true }
  // [{ id, label, columns: [{ title, links: [...] }] }]
})

const openId = ref(null)
const root = ref(null)

// Fare ile üzerine gelme (sadece fareli cihazlarda çalışır)
// (SSR'da window yoktur; sunucuda false kabul edilir, tarayıcıda açılınca gerçek değer okunur)
const canHover = ref(false)
onMounted(() => { canHover.value = window.matchMedia('(hover: hover)').matches })

const hasPanel = (cat) => cat.columns && cat.columns.length > 0

// Tıklama: dokunmatik ekranda aynı kategoriye tekrar dokunursan kapanır.
// Farede ise panel zaten üzerine gelince açıldığı için tıklama açık tutar.
const router = useRouter()
const route = useRoute()
// Sayfa değişince (bir linke tıklanınca) panel kapansın
watch(() => route.fullPath, () => { openId.value = null })

const toggle = (cat) => {
  // Alt başlığı olmayan kategoriler (Hediye Dünyası, ...) doğrudan sayfasına gider
  if (!hasPanel(cat)) { router.push(`/kategori/${cat.slug}`); return }
  // Fareli cihazda panel üzerine gelince açık; tıklamak gerçek sitedeki gibi kategori sayfasına götürür
  if (canHover.value) { router.push(`/kategori/${cat.slug}`); return }
  // Dokunmatikte ilk dokunuş paneli açar, ikinci dokunuş kapatır
  openId.value = openId.value === cat.id ? null : cat.id
}

const hoverOpen = (cat) => { if (canHover.value && hasPanel(cat)) openId.value = cat.id }
const hoverClose = () => { if (canHover.value) openId.value = null }

const close = () => { openId.value = null }
const onDocClick = (e) => { if (root.value && !root.value.contains(e.target)) close() }
const onKey = (e) => { if (e.key === 'Escape') close() }

onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div ref="root" class="menu" @mouseleave="hoverClose">
    <nav class="container menu__list">
      <div
        v-for="cat in categories"
        :key="cat.id"
        class="menu__item"
        @mouseenter="hoverOpen(cat)"
      >
        <NavItem
          :label="cat.label"
          :active="openId === cat.id"
          :highlight="cat.highlight"
          :href="`/kategori/${cat.slug}`"
          @click.prevent="toggle(cat)"
        />
      </div>
    </nav>

    <!-- Panel menü çubuğunun altında tam genişlikte açılır -->
    <template v-for="cat in categories" :key="'p' + cat.id">
      <MegaMenuPanel
        v-if="openId === cat.id"
        :title="cat.title"
        :slug="cat.slug"
        :columns="cat.columns"
        @close="close"
      />
    </template>
  </div>
</template>

<style scoped>
.menu {
  position: relative;
  border-bottom: 1px solid #ebebeb;
  background: #fff;
  z-index: 30;
}
.menu__list { display: flex; justify-content: space-between; overflow-x: auto; scrollbar-width: none; }
.menu__item { flex: 0 0 auto; }
.menu__list::-webkit-scrollbar { display: none; }
@media (max-width: 1200px) { .menu__list { justify-content: flex-start; } }
</style>
