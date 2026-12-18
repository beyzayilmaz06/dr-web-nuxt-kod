<script setup lang="ts">
// Organizma: Kategori menüsü + açılır mega menü.
// Masaüstünde üzerine gelince, dokunmatik ekranda TIKLAYINCA açılır. Dışarı tıklayınca veya Esc'ye basınca kapanır.
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import NavItem from '~/components/molecules/NavItem.vue'
import MegaMenuPanel from '~/components/molecules/MegaMenuPanel.vue'
import type { Category } from '#types'

defineProps<{ categories: Category[] }>()

const openId = ref<number | null>(null)
const root = ref<HTMLElement | null>(null)
const router = useRouter()
const route = useRoute()

// SSR'da window yoktur; tarayıcıda açılınca fareli cihaz mı diye bakılır
const canHover = ref(false)
onMounted(() => { canHover.value = window.matchMedia('(hover: hover)').matches })

const hasPanel = (cat: Category) => cat.columns.length > 0
const linkOf = (cat: Category) => (cat.slug === 'kampanyalar' ? '/kampanyalar' : `/kategori/${cat.slug}`)

// Sayfa değişince panel kapansın
watch(() => route.fullPath, () => { openId.value = null })

const toggle = (cat: Category) => {
  // Alt başlığı olmayanlar ve fareli cihazda tıklama: doğrudan kategori sayfası (gerçek sitedeki gibi)
  if (!hasPanel(cat) || canHover.value) { void router.push(linkOf(cat)); return }
  // Dokunmatikte ilk dokunuş paneli açar, ikinci dokunuş kapatır
  openId.value = openId.value === cat.id ? null : cat.id
}
const hoverOpen = (cat: Category) => { if (canHover.value && hasPanel(cat)) openId.value = cat.id }
const hoverClose = () => { if (canHover.value) openId.value = null }
const close = () => { openId.value = null }
const onDocClick = (e: MouseEvent) => { if (root.value && !root.value.contains(e.target as Node)) close() }
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }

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
          :highlight="cat.slug === 'kampanyalar'"
          :href="linkOf(cat)"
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
@media (max-width: 768px) { .menu { display: none; } }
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
