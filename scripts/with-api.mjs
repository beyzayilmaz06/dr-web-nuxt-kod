// Yardımcı: Express API'yi başlatır, hazır olunca verilen Nuxt komutunu çalıştırır, bitince API'yi kapatır.
// "npm run build" ve "npm run generate" bunu kullanır: build sırasında sayfalar (SSG) veriyi API'den çeker.
//   node scripts/with-api.mjs build     -> nuxt build
//   node scripts/with-api.mjs generate  -> nuxt generate
import { spawn } from 'node:child_process'

const API = 'http://127.0.0.1:3001/api/health'
const nuxtArgs = process.argv.slice(2)

const api = spawn(process.execPath, ['node_modules/tsx/dist/cli.mjs', 'server-api/src/index.ts'], { stdio: 'inherit' })

async function waitForApi (tries = 50) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(API)
      if (res.ok) return
    } catch { /* henüz açılmadı */ }
    await new Promise((r) => setTimeout(r, 200))
  }
  throw new Error('Express API açılmadı (port 3001 dolu olabilir)')
}

try {
  await waitForApi()
  const code = await new Promise((resolve) => {
    spawn(process.execPath, ['node_modules/nuxt/bin/nuxt.mjs', ...nuxtArgs], { stdio: 'inherit' }).on('exit', resolve)
  })
  api.kill()
  process.exit(code ?? 1)
} catch (err) {
  console.error(err instanceof Error ? err.message : err)
  api.kill()
  process.exit(1)
}
