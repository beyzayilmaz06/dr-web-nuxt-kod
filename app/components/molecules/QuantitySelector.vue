<script setup lang="ts">
// Molekül: Adet seçici (− 2 +). Adet 1 iken eksi yerine çöp kutusu görünür ve "remove" olayı gider.
import BaseIcon from '~/components/atoms/BaseIcon.vue'

const props = withDefaults(defineProps<{ qty: number; max?: number; removable?: boolean }>(), { max: 10, removable: true })
const emit = defineEmits<{ change: [qty: number]; remove: [] }>()

const dec = () => (props.qty <= 1 ? props.removable && emit('remove') : emit('change', props.qty - 1))
const inc = () => { if (props.qty < props.max) emit('change', props.qty + 1) }
</script>

<template>
  <div class="qty" role="group" aria-label="Adet">
    <button type="button" :aria-label="qty <= 1 ? 'Sil' : 'Azalt'" :disabled="qty <= 1 && !removable" @click="dec">
      <BaseIcon v-if="qty <= 1 && removable" name="trash" :size="14" />
      <template v-else>−</template>
    </button>
    <span aria-live="polite">{{ qty }}</span>
    <button type="button" aria-label="Artır" :disabled="qty >= max" @click="inc">+</button>
  </div>
</template>

<style scoped>
/* Gerçek sitedeki sepet sayacı: 88x32, açık mavi zemin, ortada adet */
.qty { display: flex; align-items: center; justify-content: space-between; width: 88px; height: 32px; margin-top: 10px; border-radius: 6px; background: rgba(8, 71, 147, .08); }
.qty button { width: 28px; height: 32px; padding: 0; border: none; background: none; color: var(--color-primary); font-size: 18px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.qty button:disabled { opacity: .35; cursor: default; }
.qty span { font-size: 14px; font-weight: 600; color: var(--color-primary); }
</style>
