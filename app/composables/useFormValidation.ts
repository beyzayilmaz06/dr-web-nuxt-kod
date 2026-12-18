// Composable: İstemci taraflı form doğrulama.
// Kullanım:
//   const { values, errors, validate, touch } = useFormValidation({ email: '', password: '' }, {
//     email: [rules.required(), rules.email()],
//     password: [rules.required(), rules.minLength(6)]
//   })
// Alan bırakılınca (blur) touch('email') o alanı kontrol eder; gönderirken validate() hepsini kontrol eder.
import { reactive } from 'vue'
import type { ValidationRule } from '#types'

/** Hazır kurallar: her biri hata mesajı ya da true döner */
export const rules = {
  required: (msg = 'Bu alan zorunludur.'): ValidationRule => (v) => (v.trim() ? true : msg),
  email: (msg = 'Geçerli bir e-posta adresi girin.'): ValidationRule => (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? true : msg),
  minLength: (n: number, msg?: string): ValidationRule => (v) => (v.length >= n ? true : msg ?? `En az ${n} karakter olmalı.`),
  maxLength: (n: number, msg?: string): ValidationRule => (v) => (v.length <= n ? true : msg ?? `En fazla ${n} karakter olabilir.`),
  /** Gerçek sitedeki şifre kuralı: en az 1 harf ve 1 rakam */
  password: (msg = 'Şifre en az 1 harf ve 1 rakam içermeli.'): ValidationRule => (v) => (/[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(v) && /\d/.test(v) ? true : msg),
  /** 05XX XXX XX XX (boşluklar serbest) */
  phone: (msg = 'Geçerli bir cep telefonu girin (05XX XXX XX XX).'): ValidationRule => (v) => (/^0?5\d{9}$/.test(v.replace(/\D/g, '')) ? true : msg),
  /** Harf ve boşluk (ad, soyad) */
  name: (msg = 'Sadece harf kullanın.'): ValidationRule => (v) => (/^[a-zA-ZçğıöşüÇĞİÖŞÜ\s'-]+$/.test(v.trim()) ? true : msg),
  postalCode: (msg = 'Posta kodu 5 haneli olmalı.'): ValidationRule => (v) => (!v || /^\d{5}$/.test(v) ? true : msg),
  /** Kart numarası: 16 hane + Luhn kontrolü (kart numaralarının son hanesi kontrol hanesidir) */
  cardNumber: (msg = 'Geçerli bir kart numarası girin.'): ValidationRule => (v) => (luhn(v.replace(/\s/g, '')) ? true : msg),
  /** AA/YY ve geçmiş tarih olmamalı */
  expiry: (msg = 'Son kullanma tarihi geçersiz (AA/YY).'): ValidationRule => (v) => (validExpiry(v) ? true : msg),
  cvc: (msg = 'CVC 3 haneli olmalı.'): ValidationRule => (v) => (/^\d{3}$/.test(v) ? true : msg),
  /** Başka bir alanla aynı olmalı (şifre tekrarı) */
  sameAs: (other: () => string, msg = 'Değerler eşleşmiyor.'): ValidationRule => (v) => (v === other() ? true : msg)
}

export function luhn (digits: string): boolean {
  if (!/^\d{16}$/.test(digits)) return false
  let sum = 0
  for (let i = 0; i < 16; i++) {
    let d = Number(digits[15 - i])
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9 }
    sum += d
  }
  return sum % 10 === 0
}

export function validExpiry (v: string, now = new Date()): boolean {
  const m = /^(\d{2})\/(\d{2})$/.exec(v)
  if (!m) return false
  const month = Number(m[1])
  const year = 2000 + Number(m[2])
  if (month < 1 || month > 12) return false
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1)
}

export function useFormValidation<T extends Record<string, string>> (initial: T, schema: Partial<Record<keyof T, ValidationRule[]>>) {
  const values = reactive({ ...initial }) as T
  const errors = reactive({}) as Partial<Record<keyof T, string>>

  /** Tek alanı kontrol et; hatasızsa true */
  function check (field: keyof T): boolean {
    for (const rule of schema[field] ?? []) {
      const result = rule(String(values[field] ?? ''))
      if (result !== true) { errors[field] = result; return false }
    }
    delete errors[field]
    return true
  }

  /** Alan bırakıldığında (blur) */
  const touch = (field: keyof T): boolean => check(field)

  /** Gönderirken bütün alanlar; hepsi geçerliyse true */
  function validate (): boolean {
    return (Object.keys(schema) as (keyof T)[]).map(check).every(Boolean)
  }

  function reset (next: Partial<T> = {}): void {
    Object.assign(values, initial, next)
    ;(Object.keys(errors) as (keyof T)[]).forEach((k) => { delete errors[k] })
  }

  return { values, errors, touch, validate, reset }
}
