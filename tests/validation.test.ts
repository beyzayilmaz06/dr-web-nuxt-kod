// FORM DOĞRULAMA testleri (app/composables/useFormValidation.ts) ve ortak kargo kuralı (shared/shipping.ts)
import { describe, it, expect } from 'vitest'
import { rules, luhn, validExpiry, useFormValidation } from '~/composables/useFormValidation'
import { shippingFor } from '#shared/shipping'

describe('doğrulama kuralları', () => {
  it('e-posta', () => {
    expect(rules.email()('demo@ornek.com')).toBe(true)
    expect(rules.email()('demo@')).not.toBe(true)
  })

  it('şifre en az 1 harf ve 1 rakam', () => {
    expect(rules.password()('Demo1234')).toBe(true)
    expect(rules.password()('12345678')).not.toBe(true)
  })

  it('telefon 05XX XXX XX XX', () => {
    expect(rules.phone()('0555 123 45 67')).toBe(true)
    expect(rules.phone()('12345')).not.toBe(true)
  })

  it('kart numarası Luhn algoritması', () => {
    expect(luhn('4242424242424242')).toBe(true)
    expect(luhn('4242424242424241')).toBe(false)
    expect(luhn('1234')).toBe(false)
  })

  it('son kullanma tarihi geçmiş olamaz', () => {
    const now = new Date(2026, 11, 18)
    expect(validExpiry('12/26', now)).toBe(true)
    expect(validExpiry('11/26', now)).toBe(false)
    expect(validExpiry('13/30', now)).toBe(false)
  })

  it('useFormValidation: validate() hatalı alanları errors içine yazar', () => {
    const form = useFormValidation({ email: '', password: '' }, {
      email: [rules.required(), rules.email()],
      password: [rules.required()]
    })
    expect(form.validate()).toBe(false)
    expect(form.errors.email).toBeTruthy()
    form.values.email = 'demo@ornek.com'
    form.values.password = 'x'
    expect(form.validate()).toBe(true)
    expect(form.errors.email).toBeUndefined()
  })
})

describe('kargo kuralı (shared/shipping.ts: tarayıcı ve sunucu aynı kodu kullanır)', () => {
  it('tutara göre kargo ücreti', () => {
    expect(shippingFor(0)).toBe(89.9)
    expect(shippingFor(999.99)).toBe(89.9)
    expect(shippingFor(1000)).toBe(29.9)
    expect(shippingFor(1500)).toBe(0)
  })
})
