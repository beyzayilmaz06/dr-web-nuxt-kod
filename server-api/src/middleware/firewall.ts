// Uygulama katmanı güvenlik duvarı (application firewall).
// Kurallar "saf fonksiyon" olarak yazıldı (unit test ile denenebilsin diye), en altta Express middleware'i var.
import type { NextFunction, Request, Response } from 'express'
import { HttpError } from '../utils/http'

// 1) İzinli IP listesi: sadece bu bilgisayar (localhost). Başka cihazlardan gelen istekler reddedilir.
//    Ağdaki başka bir cihaza izin vermek için .env dosyasına FIREWALL_ALLOW=192.168.1.20 yazılabilir.
export const ALLOWED_IPS: string[] = [
  '127.0.0.1', '::1', '::ffff:127.0.0.1',
  ...String(process.env.FIREWALL_ALLOW ?? '').split(',').map((s) => s.trim()).filter(Boolean)
]

export const isAllowedIp = (ip: string | undefined, allowed: string[] = ALLOWED_IPS): boolean => !ip || allowed.includes(ip)

// 2) İzin verilen HTTP metotları: API okuma (GET) ve tutar hesaplama (POST) yapıyor
export const ALLOWED_METHODS = ['GET', 'HEAD', 'POST', 'OPTIONS']

// 3) Şüpheli adresler: bilinen saldırı denemeleri
const BLOCKED_PATTERNS: RegExp[] = [
  /\.\.(\/|\\|%2f|%5c)/i, // ../ ile üst klasöre çıkma (path traversal)
  /\/\.(env|git|ssh|htaccess)/i, // gizli dosyalar
  /wp-admin|wp-login|phpmyadmin|\.php(\?|$)/i, // başka sistemlere yönelik botlar
  /<script|%3cscript/i, // adres içinde script (XSS denemesi)
  /(union\s+select|;\s*drop\s+table)/i // SQL injection denemesi
]

export const isSuspiciousUrl = (url: string): boolean => {
  let decoded = url
  try { decoded = decodeURIComponent(url) } catch { return true } // bozuk kodlanmış adres
  return BLOCKED_PATTERNS.some((re) => re.test(url) || re.test(decoded))
}

// 4) İstek sınırı (rate limit): bir IP 1 dakikada en fazla `limit` istek atabilir (DoS / bot koruması)
export interface RateResult {
  allowed: boolean
  remaining: number
  retryAfter?: number
}

export function createRateLimiter ({ limit = 300, windowMs = 60_000 } = {}) {
  const hits = new Map<string, { start: number; count: number }>()
  return function check (ip: string | undefined, now = Date.now()): RateResult {
    const key = ip || 'local'
    const entry = hits.get(key)
    if (!entry || now - entry.start >= windowMs) {
      hits.set(key, { start: now, count: 1 })
      return { allowed: true, remaining: limit - 1 }
    }
    entry.count++
    const retryAfter = Math.ceil((entry.start + windowMs - now) / 1000)
    return { allowed: entry.count <= limit, remaining: Math.max(0, limit - entry.count), retryAfter }
  }
}

// 5) Güvenlik başlıkları
export const SECURITY_HEADERS: Record<string, string> = {
  'X-Frame-Options': 'SAMEORIGIN', // başka sitenin içine gömülemez (clickjacking)
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
}

// 6) POST gövdesi en fazla 20 KB
export const MAX_BODY_BYTES = 20 * 1024

/** Express middleware: kurallardan biri tutmazsa istek route'a hiç ulaşmaz */
export function firewall ({ rateLimit = createRateLimiter() } = {}) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.socket.remoteAddress
    res.set(SECURITY_HEADERS)
    const block = (status: number, code: HttpError['code'], reason: string): void => {
      console.warn(`[firewall] ENGELLENDİ ${status} ${req.method} ${req.originalUrl} ip=${ip ?? '-'} sebep=${reason}`)
      next(new HttpError(status, code, reason))
    }
    if (!isAllowedIp(ip)) return block(403, 'FORBIDDEN', 'IP adresine izin yok')
    if (!ALLOWED_METHODS.includes(req.method)) return block(405, 'METHOD_NOT_ALLOWED', 'Bu metoda izin yok')
    if (isSuspiciousUrl(req.originalUrl)) return block(400, 'BAD_REQUEST', 'Şüpheli istek')
    if (Number(req.get('content-length') ?? 0) > MAX_BODY_BYTES) return block(413, 'PAYLOAD_TOO_LARGE', 'İstek gövdesi çok büyük')
    const r = rateLimit(ip)
    res.set('X-RateLimit-Remaining', String(r.remaining))
    if (!r.allowed) {
      res.set('Retry-After', String(r.retryAfter ?? 60))
      return block(429, 'TOO_MANY_REQUESTS', 'Çok fazla istek, biraz bekleyin')
    }
    next()
  }
}
