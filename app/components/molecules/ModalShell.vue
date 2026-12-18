<script setup lang="ts">
// Molekül: Pencere (modal) kabuğu. Karartılmış arka plan, ortada kutu, başlık ve × butonu.
// Esc tuşu ve arka plana tıklama "close" gönderir. İçerik slot ile verilir.
// Açıkken sayfanın kaydırılması kapatılır ve odak pencereye taşınır (erişilebilirlik).
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

const props = withDefaults(defineProps<{ open: boolean; title: string; width?: number }>(), { width: 480 })
const emit = defineEmits<{ close: [] }>()
const box = ref<HTMLElement | null>(null)

const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') emit('close') }
watch(() => props.open, async (open) => {
  if (!import.meta.client) return
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) {
    window.addEventListener('keydown', onKey)
    await nextTick()
    box.value?.focus()
  } else window.removeEventListener('keydown', onKey)
}, { immediate: true })
onBeforeUnmount(() => {
  if (!import.meta.client) return
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="modal" @click.self="emit('close')">
        <div ref="box" class="modal__box" role="dialog" aria-modal="true" :aria-label="title" tabindex="-1" :style="{ maxWidth: width + 'px' }">
          <header class="modal__head">
            <h2 class="modal__title">{{ title }}</h2>
            <button type="button" class="modal__x" aria-label="Kapat" @click="emit('close')"><BaseIcon name="close" :size="20" /></button>
          </header>
          <div class="modal__body"><slot /></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal { position: fixed; inset: 0; z-index: 200; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(7, 21, 45, .55); }
.modal__box { width: 100%; max-height: calc(100vh - 32px); overflow-y: auto; border-radius: 12px; background: #fff; box-shadow: 0 20px 50px rgba(0, 0, 0, .25); outline: none; }
.modal__head { position: sticky; top: 0; z-index: 1; display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid var(--color-border); background: #fff; }
.modal__title { margin: 0; font-size: 18px; font-weight: 700; color: var(--color-text); }
.modal__x { padding: 4px; border: none; background: none; color: #5e6a75; cursor: pointer; }
.modal__body { padding: 20px; }
.modal-enter-active, .modal-leave-active { transition: opacity .2s; }
.modal-enter-active .modal__box, .modal-leave-active .modal__box { transition: transform .2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .modal__box { transform: translateY(12px); }
</style>
