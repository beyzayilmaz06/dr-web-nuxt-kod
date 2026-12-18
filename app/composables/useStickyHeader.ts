// Composable: Yapışkan üst kısım (dr.com.tr gibi). Sayfa header'ın altına inince üst kısım ekrana sabitlenir;
// yukarı doğru kaydırınca kategori menüsü de görünür. Header'ın yeri boş bir kutuyla korunur, sayfa zıplamaz.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import type { Ref } from 'vue'

export function useStickyHeader (top: Ref<HTMLElement | null>, enabled: () => boolean = () => true) {
  const fixed = ref(false)
  const showMenu = ref(false)
  const spacer = ref(0)
  let lastY = 0

  const onScroll = () => {
    if (!enabled()) { fixed.value = false; return }
    const y = window.scrollY
    if (!fixed.value) spacer.value = top.value?.offsetHeight ?? 0
    const nowFixed = y > spacer.value
    if (nowFixed !== fixed.value) { fixed.value = nowFixed; showMenu.value = false }
    if (fixed.value && Math.abs(y - lastY) > 4) showMenu.value = y < lastY
    lastY = y
  }

  onMounted(() => { window.addEventListener('scroll', onScroll, { passive: true }); onScroll() })
  onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
  return { fixed, showMenu, spacer }
}
