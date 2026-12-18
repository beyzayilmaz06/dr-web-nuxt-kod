<script setup lang="ts">
// Molekül: Yandan açılan çekmece (drawer) kabuğu. Mini sepet (sağdan), mobil menü ve mobil filtre (soldan).
// Esc ve arka plana tıklama "close" gönderir. İçerik varsayılan slot, alt kısım "footer" slot'u.
import { watch, onBeforeUnmount } from 'vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

const props = withDefaults(defineProps<{ open: boolean; title: string; side?: 'left' | 'right'; width?: number }>(), { side: 'right', width: 400 })
const emit = defineEmits<{ close: [] }>()

const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') emit('close') }
watch(() => props.open, (open) => {
  if (!import.meta.client) return
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) window.addEventListener('keydown', onKey)
  else window.removeEventListener('keydown', onKey)
}, { immediate: true })
onBeforeUnmount(() => {
  if (!import.meta.client) return
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <Transition :name="`drawer-${side}`">
      <div v-if="open" class="drawer" :class="`drawer--${side}`" @click.self="emit('close')">
        <aside class="drawer__panel" role="dialog" aria-modal="true" :aria-label="title" :style="{ width: width + 'px' }">
          <header class="drawer__head">
            <h2 class="drawer__title">{{ title }}</h2>
            <button type="button" class="drawer__x" aria-label="Kapat" @click="emit('close')"><BaseIcon name="close" :size="20" /></button>
          </header>
          <div class="drawer__body"><slot /></div>
          <footer v-if="$slots.footer" class="drawer__foot"><slot name="footer" /></footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer { position: fixed; inset: 0; z-index: 190; display: flex; background: rgba(7, 21, 45, .45); }
.drawer--right { justify-content: flex-end; }
.drawer__panel { display: flex; flex-direction: column; max-width: 92vw; height: 100%; background: #fff; box-shadow: 0 0 30px rgba(0, 0, 0, .2); }
.drawer__head { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid var(--color-border); }
.drawer__title { margin: 0; font-size: 18px; font-weight: 700; color: var(--color-text); }
.drawer__x { padding: 4px; border: none; background: none; color: #5e6a75; cursor: pointer; }
.drawer__body { flex: 1; overflow-y: auto; padding: 16px 20px; }
.drawer__foot { padding: 16px 20px; border-top: 1px solid var(--color-border); background: #f9f9fa; }
.drawer-right-enter-active, .drawer-right-leave-active, .drawer-left-enter-active, .drawer-left-leave-active { transition: opacity .25s; }
.drawer-right-enter-active .drawer__panel, .drawer-right-leave-active .drawer__panel, .drawer-left-enter-active .drawer__panel, .drawer-left-leave-active .drawer__panel { transition: transform .25s; }
.drawer-right-enter-from, .drawer-right-leave-to, .drawer-left-enter-from, .drawer-left-leave-to { opacity: 0; }
.drawer-right-enter-from .drawer__panel, .drawer-right-leave-to .drawer__panel { transform: translateX(100%); }
.drawer-left-enter-from .drawer__panel, .drawer-left-leave-to .drawer__panel { transform: translateX(-100%); }
</style>
