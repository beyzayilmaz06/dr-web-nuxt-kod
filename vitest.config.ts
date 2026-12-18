// Unit test ayarları (Vitest). Çalıştırmak için: npm test
// Bileşen testleri tarayıcı yerine happy-dom (sahte tarayıcı) içinde çalışır.
// Nuxt'taki kısayollar (~, #types, #shared) burada da aynı klasörleri gösterir.
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

const dir = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '~': dir('./app'),
      '#types': dir('./types'),
      '#shared': dir('./shared')
    }
  },
  test: {
    environment: 'happy-dom',
    include: ['tests/**/*.test.ts']
  }
})
