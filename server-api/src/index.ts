// Express API sunucusunu başlatır: npm run api -> http://127.0.0.1:3001/api
// Sadece 127.0.0.1'de dinler: ağdaki başka cihazlar bağlanamaz (firewall'un ilk katmanı).
import { createApp } from './app'

const PORT = Number(process.env.API_PORT ?? 3001)
const HOST = process.env.API_HOST ?? '127.0.0.1'
const origins = String(process.env.CORS_ORIGINS ?? 'http://127.0.0.1:3000,http://localhost:3000').split(',').map((s) => s.trim())

createApp({ origins }).listen(PORT, HOST, () => {
  console.log(`D&R API (Express): http://${HOST}:${PORT}/api`)
})
