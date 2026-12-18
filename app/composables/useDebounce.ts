// Composable: Bir değer değiştikten sonra `delay` ms boyunca yeni değişiklik olmazsa güncellenen kopyası.
// Arama kutusunda her harfte API'ye istek atmamak için kullanılır.
import { ref, watch, onBeforeUnmount } from 'vue'
import type { Ref } from 'vue'

export function useDebounce<T> (source: Ref<T>, delay = 300): Ref<T> {
  const debounced = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(source, (value) => {
    clearTimeout(timer)
    timer = setTimeout(() => { debounced.value = value }, delay)
  })
  onBeforeUnmount(() => clearTimeout(timer))
  return debounced
}
