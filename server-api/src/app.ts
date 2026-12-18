// Express uygulaması: middleware'ler ve route'lar burada birleşir.
// index.ts bunu 3001 portunda başlatır; testler (supertest) ise doğrudan bu fonksiyonu kullanır.
import cors from 'cors'
import express from 'express'
import type { Express } from 'express'
import { errorHandler, notFoundHandler } from './middleware/errors'
import { createRateLimiter, firewall } from './middleware/firewall'
import { brandsRouter } from './routes/brands'
import { catalogRouter } from './routes/catalog'
import { ordersRouter } from './routes/orders'
import { siteRouter } from './routes/site'

export interface AppOptions {
  /** CORS ile izin verilen ön yüz adresleri */
  origins?: string[]
  rateLimit?: number
}

export function createApp ({ origins = ['http://127.0.0.1:3000', 'http://localhost:3000'], rateLimit = 600 }: AppOptions = {}): Express {
  const app = express()
  app.disable('x-powered-by') // sunucunun Express olduğunu söyleme

  // 1) Firewall: IP listesi, metot, şüpheli adres, gövde boyutu, rate limit
  app.use(firewall({ rateLimit: createRateLimiter({ limit: rateLimit, windowMs: 60_000 }) }))
  // 2) CORS: Nuxt (3000) tarayıcıdan bu API'ye (3001) istek atabilsin; başka siteler atamasın
  app.use(cors({ origin: origins, methods: ['GET', 'POST'] }))
  // 3) JSON gövde (en fazla 20 KB)
  app.use(express.json({ limit: '20kb' }))

  // 4) Route'lar
  app.use('/api', siteRouter, catalogRouter, brandsRouter, ordersRouter)

  // 5) Hatalar
  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
