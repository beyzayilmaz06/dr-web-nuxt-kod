<script setup>
// Organizma: Sepet sayfasındaki sade header (dr.com.tr "site-header-light").
// 84px yükseklik, alt çizgi #f0f0f0; logo (73px), 560px arama (logodan 192px sonra),
// sağda açık mavi "Siparişlerim" ve lacivert "Giriş Yap" butonları (42px, 6px köşe).
import BaseLogo from '@/components/atoms/BaseLogo.vue'
import SearchBar from '@/components/molecules/SearchBar.vue'
defineProps({
  userName: { type: String, default: '' },
  suggestions: { type: Array, default: () => [] },
  query: { type: String, default: '' }
})
defineEmits(['search', 'suggest'])
</script>

<template>
  <header class="lh">
    <div class="container lh__content">
      <BaseLogo class="lh__logo" />
      <div class="lh__search"><SearchBar :suggestions="suggestions" :query="query" @search="$emit('search', $event)" @type="$emit('suggest', $event)" /></div>
      <div class="lh__tools">
        <RouterLink :to="userName ? '/hesabim' : '/login'" class="st-btn st-btn--light">Siparişlerim</RouterLink>
        <RouterLink v-if="userName" to="/hesabim" class="st-btn st-btn--narrow">Hesabım</RouterLink>
        <RouterLink v-else to="/login" class="st-btn st-btn--narrow">Giriş Yap</RouterLink>
      </div>
    </div>
  </header>
</template>

<style scoped>
.lh { border-bottom: 1px solid #f0f0f0; background: #fff; }
.lh__content { display: flex; align-items: center; height: 84px; }
.lh__logo, .lh__logo :deep(.logo__img) { width: 73px; height: 56px; }
.lh__search { flex: 0 0 560px; margin-left: 192px; }
.lh__tools { display: flex; align-items: center; margin-left: auto; }
.st-btn {
  display: flex; align-items: center; height: 42px; padding: 0 30px; border-radius: 6px;
  background: #084793; color: #fff; font-size: 14px; font-weight: 600; line-height: 21px; transition: .5s;
}
.st-btn:hover { background: #1256a7; color: #fff; }
.st-btn--light { margin-right: 40px; background: #f0f4f9; color: #084793; }
.st-btn--light:hover { background: #e3efff; color: #084793; }
.st-btn--narrow { padding: 0 10px; }
@media (max-width: 1100px) { .lh__search { flex: 1; margin: 0 20px; } .st-btn--light { margin-right: 12px; padding: 0 14px; } }
@media (max-width: 700px) { .lh__search { display: none; } }
</style>
