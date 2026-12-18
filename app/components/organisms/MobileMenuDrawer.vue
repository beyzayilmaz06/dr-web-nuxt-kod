<script setup lang="ts">
// Organizma: Mobil menü çekmecesi (768px altında hamburger ile soldan açılır).
// Kategoriler akordeon: başlığa dokununca alt kategoriler açılır. Altta hesap bağlantıları.
import { ref, computed } from 'vue'
import DrawerShell from '~/components/molecules/DrawerShell.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import { useSiteStore } from '~/stores/site'
import { useUiStore } from '~/stores/ui'
import { useAuthStore } from '~/stores/auth'

const site = useSiteStore()
const ui = useUiStore()
const auth = useAuthStore()
const open = computed(() => ui.drawer === 'mobileMenu')
const expanded = ref<number | null>(null)
const subs = (id: number) => {
  const cat = site.categories.find((c) => c.id === id)
  const seen = new Set<string>()
  return (cat?.columns ?? []).flatMap((c) => c.links).filter((l) => !seen.has(l.slug) && seen.add(l.slug)).slice(0, 14)
}
const close = () => ui.closeDrawer()
</script>

<template>
  <DrawerShell :open="open" title="Menü" side="left" :width="330" @close="close">
    <nav aria-label="Kategoriler">
      <div v-for="cat in site.categories" :key="cat.id" class="mm__group">
        <button type="button" class="mm__cat" :aria-expanded="expanded === cat.id" @click="expanded = expanded === cat.id ? null : cat.id">
          <span>{{ cat.title }}</span>
          <BaseIcon name="chevron-down" :size="16" :class="{ 'is-open': expanded === cat.id }" />
        </button>
        <div v-if="expanded === cat.id" class="mm__subs">
          <RouterLink :to="cat.slug === 'kampanyalar' ? '/kampanyalar' : `/kategori/${cat.slug}`" class="mm__all" @click="close">Tüm {{ cat.title }}</RouterLink>
          <RouterLink v-for="s in subs(cat.id)" :key="s.slug" :to="`/kategori/${cat.slug}/${s.slug}`" @click="close">{{ s.label }}</RouterLink>
        </div>
      </div>
    </nav>
    <div class="mm__links">
      <RouterLink :to="auth.isLoggedIn ? '/hesabim' : '/login'" @click="close"><BaseIcon name="user-o" :size="18" /> {{ auth.isLoggedIn ? 'Hesabım' : 'Giriş Yap / Üye Ol' }}</RouterLink>
      <RouterLink to="/hesabim/siparislerim" @click="close"><BaseIcon name="box" :size="18" /> Siparişlerim</RouterLink>
      <RouterLink to="/hesabim/favorilerim" @click="close"><BaseIcon name="heart-o" :size="18" /> Favori Listem</RouterLink>
      <RouterLink to="/markalar" @click="close"><BaseIcon name="store" :size="18" /> Markalar</RouterLink>
      <RouterLink to="/yardim" @click="close"><BaseIcon name="chat" :size="18" /> Yardım</RouterLink>
    </div>
  </DrawerShell>
</template>

<style scoped>
.mm__group { border-bottom: 1px solid var(--color-border); }
.mm__cat { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 14px 0; border: none; background: none; font-family: inherit; font-size: 15px; font-weight: 600; color: var(--color-text); }
.mm__cat svg { transition: transform .2s; }
.mm__cat svg.is-open { transform: rotate(180deg); }
.mm__subs { display: flex; flex-direction: column; padding: 0 0 12px 12px; }
.mm__subs a { padding: 7px 0; font-size: 14px; color: #444; }
.mm__subs .mm__all { font-weight: 700; color: var(--color-primary); }
.mm__links { display: flex; flex-direction: column; gap: 4px; margin-top: 20px; }
.mm__links a { display: flex; align-items: center; gap: 10px; padding: 10px 0; font-size: 14px; font-weight: 600; color: var(--color-primary); }
</style>
