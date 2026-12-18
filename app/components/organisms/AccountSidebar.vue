<script setup lang="ts">
// Organizma: Hesabım sayfalarının sol menüsü (layouts/account.vue kullanır).
// Kullanıcı bilgisi prop olarak gelir; "Çıkış Yap" olayı emit ile layout'a gider.
import BaseIcon from '~/components/atoms/BaseIcon.vue'

defineProps<{ name: string; email: string }>()
defineEmits<{ logout: [] }>()

// Menü bağlantıları: hepsi /hesabim altında iç içe (nested) rotalardır
const links = [
  { to: '/hesabim', label: 'Kullanıcı Bilgilerim', icon: 'user', exact: true },
  { to: '/hesabim/siparislerim', label: 'Siparişlerim', icon: 'truck', exact: false },
  { to: '/hesabim/adreslerim', label: 'Adreslerim', icon: 'map-pin', exact: false },
  { to: '/hesabim/favorilerim', label: 'Favorilerim', icon: 'heart', exact: false },
  { to: '/hesabim/yorumlarim', label: 'Yorumlarım', icon: 'edit', exact: false }
] as const
</script>

<template>
  <aside class="acc-side" aria-label="Hesap menüsü">
    <div class="acc-side__user">
      <span class="acc-side__avatar" aria-hidden="true">{{ name.charAt(0).toLocaleUpperCase('tr') || '?' }}</span>
      <div>
        <strong>{{ name || 'Üye' }}</strong>
        <small>{{ email }}</small>
      </div>
    </div>
    <nav>
      <RouterLink
        v-for="l in links" :key="l.to" :to="l.to" class="acc-side__link"
        :exact-active-class="l.exact ? 'is-active' : ''" :active-class="l.exact ? '' : 'is-active'"
      >
        <BaseIcon :name="l.icon" :size="18" /> {{ l.label }}
      </RouterLink>
      <button type="button" class="acc-side__link acc-side__logout" @click="$emit('logout')">
        <BaseIcon name="logout" :size="18" /> Çıkış Yap
      </button>
    </nav>
  </aside>
</template>

<style scoped>
.acc-side { width: 260px; flex-shrink: 0; border: 1px solid #e6eaef; border-radius: 12px; background: #fff; overflow: hidden; }
.acc-side__user { display: flex; align-items: center; gap: 12px; padding: 18px; background: #f3f6fa; }
.acc-side__user strong { display: block; font-size: 15px; color: var(--color-text); }
.acc-side__user small { display: block; font-size: 12px; color: #5e6a75; word-break: break-all; }
.acc-side__avatar {
  display: flex; align-items: center; justify-content: center; flex-shrink: 0; width: 42px; height: 42px;
  border-radius: 50%; background: var(--color-primary); color: #fff; font-weight: 700; font-size: 18px;
}
.acc-side nav { display: flex; flex-direction: column; padding: 8px 0; }
.acc-side__link {
  display: flex; align-items: center; gap: 10px; padding: 12px 18px; border: none; border-left: 3px solid transparent;
  background: none; font: inherit; font-size: 14px; color: var(--color-text); text-align: left; cursor: pointer;
}
.acc-side__link:hover { background: #f8fafc; color: var(--color-primary); }
.acc-side__link.is-active { border-left-color: var(--color-primary); color: var(--color-primary); font-weight: 600; background: #f3f6fa; }
.acc-side__logout { color: var(--color-red, #e20714); }
@media (max-width: 900px) {
  .acc-side { width: 100%; }
  .acc-side nav { flex-direction: row; overflow-x: auto; padding: 0; }
  .acc-side__link { white-space: nowrap; border-left: none; border-bottom: 3px solid transparent; }
  .acc-side__link.is-active { border-bottom-color: var(--color-primary); }
}
</style>
