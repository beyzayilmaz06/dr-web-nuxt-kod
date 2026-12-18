// COUNTER STORE: Pinia'nın en basit örneği (setup store / Composition API yazımı).
//   state -> ref()  |  getter -> computed()  |  action -> function
// Bu projede "bu oturumda gezilen sayfa sayısı": app.vue her sayfa değişiminde increment() çağırır,
// Hesabım > Kullanıcı Bilgilerim sayfası count'u gösterir. İki farklı yer AYNI store'u paylaşır.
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
