// Uygulama katmanı güvenlik duvarı (application firewall) kuralları.
// Middleware (server/middleware/01.firewall.js) her istekte bu fonksiyonları çağırır.
// Kurallar ayrı dosyada ve "saf fonksiyon" oldukları için unit test ile kolayca denenebilir (tests/firewall.test.js).

// 1) İzinli IP listesi: sadece bu bilgisayar (localhost). Başka cihazlardan gelen istekler reddedilir.
//    Ağdaki başka bir cihaza izin vermek için .env dosyasına FIREWALL_ALLOW=192.168.1.20 yazılabilir.
export const ALLOWED_IPS = ['127.0.0.1', '::1', '::ffff:127.0.0.1', ...String(process.env.FIREWALL_ALLOW || '').split(',').map((s) => s.trim()).filter(Boolean)]

export const isAllowedIp = (ip, allowed = ALLOWED_IPS) => !ip || allowed.includes(ip) // ip yoksa (prerender, iç çağrı) yerel sayılır

// 2) İzin verilen HTTP metotları: site sadece okuma (GET/HEAD) ve sipariş (POST) yapıyor
export const ALLOWED_METHODS = ['GET', 'HEAD', 'POST', 'OPTIONS']

// 3) Şüpheli adresler: bilinen saldırı denemeleri (gizli dosyalar, yönetim panelleri, klasör dışına çıkma)
const BLOCKED_PATTERNS = [
  /\.\.(\/|\\|%2f|%5c)/i, // ../ ile üst klasöre çıkma (path traversal)
  /\/\.(env|git|ssh|htaccess)/i, // gizli dosyalar
  /wp-admin|wp-login|phpmyadmin|\.php(\?|$)/i, // başka sistemlere yönelik tarayıcı botları
  /<script|%3cscript/i, // adres içinde script (XSS denemesi)
  /(union\s+select|;\s*drop\s+table)/i // SQL injection denemesi
]
export const isSuspiciousUrl = (url) => {
  let decoded = url
  try { decoded = decodeURIComponent(url) } catch { return true } // bozuk kodlanmış adres
  return BLOCKED_PATTERNS.some((re) => re.test(url) || re.test(decoded))
}

// 4) İstek sınırı (rate limit): Bir IP 1 dakikada en fazla LIMIT istek atabilir (DoS / bot koruması).
//    "Sabit pencere" yöntemi: her IP için { pencere başlangıcı, sayaç } RAM'de tutulur.
export function createRateLimiter ({ limit = 300, windowMs = 60_000 } = {}) {
  const hits = new Map()
  return function check (ip, now = Date.now()) {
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

// 5) Güvenlik başlıkları: tarayıcıya "bu sayfayı başka siteye gömme, dosya türünü tahmin etme" gibi kurallar
export const SECURITY_HEADERS = {
  'X-Frame-Options': 'SAMEORIGIN', // sayfa başka bir sitenin içine (iframe) gömülemez (clickjacking)
  'X-Content-Type-Options': 'nosniff', // dosya türü tahmin edilmez
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()', // kamera/mikrofon/konum kapalı
  'Cross-Origin-Opener-Policy': 'same-origin'
}

// 6) POST gövdesi en fazla 20 KB olabilir (büyük gövdeyle sunucuyu yorma denemesi)
export const MAX_BODY_BYTES = 20 * 1024
