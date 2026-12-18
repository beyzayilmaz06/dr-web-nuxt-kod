// COUNTER STORE: Pinia'nın en basit örneği (setup store / Composition API yazımı).
//   state   -> ref()       : count
//   getter  -> computed()  : double, isEmpty
//   action  -> function    : increment, decrement, reset
// Bu projede "bu oturumda gezilen sayfa sayısı" için kullanılır:
// layout her sayfa değişiminde increment() çağırır, Hesabım sayfası count'u gösterir.
// Yani iki farklı yer AYNI store'u paylaşır (state management'ın amacı budur).
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)

  const double = computed(() => count.value * 2)
  const isEmpty = computed(() => count.value === 0)

  function increment (step = 1) { count.value += step }
  function decrement (step = 1) { count.value = Math.max(0, count.value - step) }
  function reset () { count.value = 0 }

  return { count, double, isEmpty, increment, decrement, reset }
})
