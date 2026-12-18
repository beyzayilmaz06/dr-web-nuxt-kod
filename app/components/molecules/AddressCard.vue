<script setup lang="ts">
// Molekül: Adres kutusu. Adreslerim sayfasında düzenle/sil, ödeme adımında "seç" olarak kullanılır.
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseRadio from '~/components/atoms/BaseRadio.vue'
import type { Address } from '#types'

withDefaults(defineProps<{ address: Address; selectable?: boolean; selected?: boolean }>(), { selectable: false, selected: false })
defineEmits<{ edit: [address: Address]; remove: [address: Address]; select: [id: string] }>()
</script>

<template>
  <article class="addr" :class="{ 'is-selected': selected }">
    <header class="addr__head">
      <BaseRadio v-if="selectable" name="address" :value="address.id" :checked="selected" @select="$emit('select', $event)">
        <strong>{{ address.title }}</strong>
      </BaseRadio>
      <strong v-else class="addr__title"><BaseIcon name="map-pin" :size="16" /> {{ address.title }}</strong>
      <span v-if="address.isDefault" class="addr__default">Varsayılan</span>
    </header>
    <p class="addr__name">{{ address.name }} {{ address.surname }}</p>
    <p class="addr__line">{{ address.line }}</p>
    <p class="addr__line">{{ address.district }} / {{ address.city }} {{ address.postalCode }}</p>
    <p class="addr__line">{{ address.phone }}</p>
    <footer class="addr__actions">
      <button type="button" @click="$emit('edit', address)"><BaseIcon name="edit" :size="14" /> Düzenle</button>
      <button type="button" class="addr__del" @click="$emit('remove', address)"><BaseIcon name="trash" :size="14" /> Sil</button>
    </footer>
  </article>
</template>

<style scoped>
.addr { padding: 16px; border: 1px solid var(--color-border); border-radius: 10px; background: #fff; }
.addr.is-selected { border-color: var(--color-primary); box-shadow: 0 0 0 1px var(--color-primary); }
.addr__head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px; }
.addr__title { display: flex; align-items: center; gap: 6px; font-size: 15px; color: var(--color-primary); }
.addr__default { padding: 2px 8px; border-radius: 10px; background: #e9f7ee; color: #0b6b2a; font-size: 11px; font-weight: 700; }
.addr__name { margin: 0 0 4px; font-size: 14px; font-weight: 600; }
.addr__line { margin: 0; font-size: 13px; line-height: 1.6; color: #555; }
.addr__actions { display: flex; gap: 16px; margin-top: 12px; }
.addr__actions button { display: inline-flex; align-items: center; gap: 4px; padding: 0; border: none; background: none; color: var(--color-primary); font-family: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.addr__actions .addr__del { color: var(--color-accent); }
</style>
