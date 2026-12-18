<script setup lang="ts">
// Molekül: Header sağındaki "Giriş / Kayıt Ol", "Favori Listem", "Sepetim".
// Gerçek sitedeki gibi ikon solda, yazı sağda (yan yana).
// "to" verilirse bağlantı, verilmezse buton olur (Sepetim mini sepet çekmecesini açar).
import { resolveComponent } from 'vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

const RouterLink = resolveComponent('RouterLink')

withDefaults(defineProps<{ icon: string; label: string; count?: number | null; to?: string; size?: number; color?: string }>(), {
  count: null, to: undefined, size: 25, color: '#07152d'
})
defineEmits<{ click: [] }>()
</script>

<template>
  <component :is="to ? RouterLink : 'button'" :to="to" :type="to ? undefined : 'button'" class="action" @click="$emit('click')">
    <span class="action__icon" :style="{ color }">
      <BaseIcon :name="icon" :size="size" />
      <span v-if="count !== null" class="action__count" :class="{ 'action__count--full': count > 0 }">{{ count }}</span>
    </span>
    <span class="action__label">{{ label }}</span>
  </component>
</template>

<style scoped>
.action {
  display: flex; align-items: center; gap: 5px;
  font-size: 13px; font-weight: 600; line-height: 19.5px;
  color: #000;
  /* buton olarak çizildiğinde (sepet çekmecesi) tarayıcının varsayılan kenarlığı olmasın */
  padding: 0; border: none; background: none; font-family: inherit; cursor: pointer;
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
