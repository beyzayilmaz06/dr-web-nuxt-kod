// FIREWALL testleri: Express ve Nuxt sunucusunun kullandığı güvenlik kuralları (server-api/src/middleware/firewall.ts)
import { describe, it, expect } from 'vitest'
import { isAllowedIp, isSuspiciousUrl, createRateLimiter, ALLOWED_METHODS, SECURITY_HEADERS } from '../server-api/src/middleware/firewall'

describe('firewall', () => {
  it('sadece bu bilgisayarın IP adreslerine izin verir', () => {
    expect(isAllowedIp('127.0.0.1')).toBe(true)
    expect(isAllowedIp('::1')).toBe(true)
    expect(isAllowedIp('85.105.10.20')).toBe(false)
  })

  it('şüpheli adresleri yakalar, normal adresleri geçirir', () => {
    expect(isSuspiciousUrl('/../../etc/passwd')).toBe(true)
    expect(isSuspiciousUrl('/..%2f..%2fetc/passwd')).toBe(true)
    expect(isSuspiciousUrl('/.env')).toBe(true)
    expect(isSuspiciousUrl('/wp-admin/')).toBe(true)
    expect(isSuspiciousUrl('/arama?q=<script>alert(1)</script>')).toBe(true)
    expect(isSuspiciousUrl('/kategori/kitap/roman')).toBe(false)
    expect(isSuspiciousUrl('/arama?q=sabahattin%20ali')).toBe(false)
  })

  it('DELETE/PUT gibi metotlara izin vermez', () => {
    expect(ALLOWED_METHODS).toContain('GET')
    expect(ALLOWED_METHODS).not.toContain('DELETE')
    expect(ALLOWED_METHODS).not.toContain('PUT')
  })

  it('rate limit: sınır aşılınca reddeder, süre dolunca sıfırlanır', () => {
    const check = createRateLimiter({ limit: 3, windowMs: 1000 })
    expect(check('1.1.1.1', 0).allowed).toBe(true)
    expect(check('1.1.1.1', 10).allowed).toBe(true)
    expect(check('1.1.1.1', 20).allowed).toBe(true)
    expect(check('1.1.1.1', 30).allowed).toBe(false) // 4. istek
    expect(check('2.2.2.2', 30).allowed).toBe(true) // başka IP etkilenmez
    expect(check('1.1.1.1', 1500).allowed).toBe(true) // yeni pencere
  })

  it('güvenlik başlıkları tanımlı', () => {
    expect(SECURITY_HEADERS['X-Content-Type-Options']).toBe('nosniff')
    expect(SECURITY_HEADERS['X-Frame-Options']).toBe('SAMEORIGIN')
  })
})
