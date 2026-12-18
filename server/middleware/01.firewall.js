// SUNUCU FIREWALL'U (Nitro server middleware)
// server/middleware klasöründeki dosyalar, HER istekte (sayfa, API, dosya) sayfadan ÖNCE çalışır.
// Bir kural ihlal edilirse istek burada durdurulur ve sayfaya / API'ye hiç ulaşmaz.
// Ayrıca sunucu sadece 127.0.0.1'de dinler (nuxt.config.ts > devServer.host), yani dış ağa zaten kapalıdır.
import {
  isAllowedIp, ALLOWED_METHODS, isSuspiciousUrl, createRateLimiter, SECURITY_HEADERS, MAX_BODY_BYTES
} from '../utils/firewall.js'

const rateLimit = createRateLimiter({ limit: 300, windowMs: 60_000 })

// İsteği yapan IP. Geliştirme modunda (npm run dev) istekler Nuxt'ın iç vekil sunucusundan geçtiği için
// gerçek adres X-Forwarded-For başlığındadır. Sunucunun SSR sırasında kendi API'sine yaptığı iç çağrılarda IP yoktur.
const clientIp = (event) => getRequestIP(event) || getRequestIP(event, { xForwardedFor: true })

const block = (event, statusCode, reason) => {
  const ip = clientIp(event) || 'iç çağrı'
  console.warn(`[firewall] ENGELLENDİ ${statusCode} ${event.method} ${event.path} ip=${ip} sebep=${reason}`)
  throw createError({ statusCode, message: reason })
}

export default defineEventHandler((event) => {
  const ip = clientIp(event)

  // Her cevaba güvenlik başlıkları eklenir
  setResponseHeaders(event, SECURITY_HEADERS)

  // 1) IP izin listesi
  if (!isAllowedIp(ip)) block(event, 403, 'IP adresine izin yok')

  // 2) HTTP metodu
  if (!ALLOWED_METHODS.includes(event.method)) block(event, 405, 'Bu metoda izin yok')

  // 3) Şüpheli adres
  if (isSuspiciousUrl(event.path)) block(event, 400, 'Şüpheli istek')

  // 4) Gövde boyutu (POST)
  const size = Number(getRequestHeader(event, 'content-length') || 0)
  if (size > MAX_BODY_BYTES) block(event, 413, 'İstek gövdesi çok büyük')

  // 5) İstek sınırı: sadece tarayıcıdan gelen API isteklerine uygulanır (sayfa dosyaları, görseller ve
  //    sunucunun SSR sırasında kendi kendine yaptığı iç çağrılar sayılmaz)
  if (ip && event.path.startsWith('/api/')) {
    const r = rateLimit(ip)
    setResponseHeader(event, 'X-RateLimit-Remaining', String(r.remaining))
    if (!r.allowed) {
      setResponseHeader(event, 'Retry-After', String(r.retryAfter))
      block(event, 429, 'Çok fazla istek, biraz bekleyin')
    }
  }
})
