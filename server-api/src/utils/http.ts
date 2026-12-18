// HTTP yardımcıları: tutarlı hata cevabı ve sorgu parametresi okuma.
import type { ApiError } from '../../../types'

type ErrorCode = ApiError['error']['code']

/** Route içinde "throw new HttpError(404, 'NOT_FOUND', 'Ürün bulunamadı')" -> hata middleware'i JSON'a çevirir */
export class HttpError extends Error {
  constructor (public status: number, public code: ErrorCode, message: string) {
    super(message)
  }
}

export const notFound = (message: string) => new HttpError(404, 'NOT_FOUND', message)
export const badRequest = (message: string) => new HttpError(400, 'BAD_REQUEST', message)

/** Express sorgu değeri: string, string[] ya da undefined olabilir */
type QueryValue = unknown

/** Tek bir yazı değeri (dizi gelirse ilki), en fazla max karakter */
export const qString = (v: QueryValue, max = 100): string => {
  const first = Array.isArray(v) ? v[0] : v
  return typeof first === 'string' ? first.trim().slice(0, max) : ''
}

/** Tekrarlanan parametreler (?publishers=A&publishers=B) -> ['A', 'B'] */
export const qList = (v: QueryValue): string[] => {
  const arr = Array.isArray(v) ? v : v === undefined ? [] : [v]
  return arr.filter((x): x is string => typeof x === 'string' && x.length > 0).slice(0, 30).map((x) => x.slice(0, 100))
}

export const qNumberList = (v: QueryValue): number[] => qList(v).map(Number).filter((n) => Number.isFinite(n))

/** Sayı; geçersizse varsayılan, [min, max] aralığına sıkıştırılır */
export const qInt = (v: QueryValue, def: number, min: number, max: number): number => {
  const n = Number.parseInt(qString(v), 10)
  return Number.isFinite(n) ? Math.min(Math.max(n, min), max) : def
}

export const qNumberOrNull = (v: QueryValue): number | null => {
  const s = qString(v)
  if (s === '') return null
  const n = Number(s)
  return Number.isFinite(n) && n >= 0 ? n : null
}

/** "1", "true" -> true */
export const qBool = (v: QueryValue): boolean => ['1', 'true'].includes(qString(v))
