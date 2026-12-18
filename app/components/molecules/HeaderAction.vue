<script setup>
import BaseIcon from '@/components/atoms/BaseIcon.vue'

// Molekül: Header sağındaki "Giriş / Kayıt Ol", "Favori Listem", "Sepetim".
// Gerçek sitedeki gibi ikon solda, yazı sağda (yan yana).
defineProps({
  icon: { type: String, required: true },
  label: { type: String, required: true },
  count: { type: Number, default: null }, // null ise balon hiç çıkmaz
  to: { type: String, default: '/' },
  size: { type: Number, default: 25 },        // gerçek sitede 21-27px arası ince çizgili ikonlar
  color: { type: String, default: '#07152d' }
})
</script>

<template>
  <RouterLink :to="to" class="action">
    <span class="action__icon" :style="{ color }">
      <BaseIcon :name="icon" :size="size" />
      <span v-if="count !== null" class="action__count" :class="{ 'action__count--full': count > 0 }">{{ count }}</span>
    </span>
    <span class="action__label">{{ label }}</span>
  </RouterLink>
</template>

<style scoped>
.action {
  display: flex; align-items: center; gap: 5px;
  font-size: 13px; font-weight: 600; line-height: 19.5px;
  color: #000;
}
.action:hover { color: var(--color-primary); }
.action__icon { position: relative; display: flex; }
.action__count {
  position: absolute; top: -7px; right: -7px;
  min-width: 16px; height: 16px; padding: 0 4px;
  border-radius: 8px;
  background: #d6d6d6; color: #fff;
  font-size: 10px; font-weight: 600; line-height: 16px; text-align: center;
}
.action__count--full { background: var(--color-accent); } /* sepette ürün varsa kırmızı */
</style>
