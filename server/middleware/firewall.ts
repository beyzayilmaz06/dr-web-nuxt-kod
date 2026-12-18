// Nuxt (SSR) sunucusunun firewall'u: her sayfa isteğinde, sayfa üretilmeden ÖNCE çalışır.
// Kurallar Express API ile aynı dosyadan gelir (server-api/src/middleware/firewall.ts), iki sunucu aynı kuralları kullanır.
import { ALLOWED_METHODS, SECURITY_HEADERS, isAllowedIp, isSuspiciousUrl } from '../../server-api/src/middleware/firewall'

export default defineEventHandler((event) => {
  setResponseHeaders(event, SECURITY_HEADERS)
  // Geliştirme modunda istekler Nuxt'ın iç vekilinden geçer; gerçek adres X-Forwarded-For başlığındadır
  const ip = getRequestIP(event) ?? getRequestIP(event, { xForwardedFor: true })
  const block = (statusCode: number, reason: string) => {
    console.warn(`[firewall] ENGELLENDİ ${statusCode} ${event.method} ${event.path} ip=${ip ?? '-'} sebep=${reason}`)
    throw createError({ statusCode, statusMessage: reason })
  }
  if (!isAllowedIp(ip)) block(403, 'IP adresine izin yok')
  if (!ALLOWED_METHODS.includes(event.method)) block(405, 'Bu metoda izin yok')
  if (isSuspiciousUrl(event.path)) block(400, 'Şüpheli istek')
})
