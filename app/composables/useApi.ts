// Composable: Express API'ye istek atan küçük yardımcı.
// SSR sırasında sunucu içi adres (runtimeConfig.apiBase), tarayıcıda public adres kullanılır.
// Express'in cevap zarfı { data, meta } açılır; hata olursa API'nin Türkçe mesajı ApiRequestError olarak fırlatılır.
import type { ApiError, ApiResponse } from '#types'

export class ApiRequestError extends Error {
  constructor (public status: number, message: string) {
    super(message)
  }

  /** Nuxt hatayı NuxtError'a sararken bu alanı korur (404 sayfası doğru kodla gösterilsin) */
  get statusCode (): number { return this.status }
}

type Query = Record<string, string | number | boolean | string[] | number[] | null | undefined>

/** Boş değerleri (false, '', null, boş dizi) sorgudan çıkar: adres kısa ve önbellek anahtarı sabit kalsın */
export const cleanQuery = (q: Query = {}): Query =>
  Object.fromEntries(Object.entries(q).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== false && !(Array.isArray(v) && !v.length)))

export function useApi () {
  const config = useRuntimeConfig()
  const baseURL = import.meta.server ? config.apiBase : config.public.apiBase

  async function request<T, M = undefined> (path: string, options: { method?: 'GET' | 'POST'; query?: Query; body?: object } = {}): Promise<ApiResponse<T, M>> {
    try {
      return await $fetch<ApiResponse<T, M>>(path, {
        baseURL,
        method: options.method ?? 'GET',
        query: cleanQuery(options.query),
        body: options.body
      })
    } catch (err) {
      const e = err as { statusCode?: number; data?: Partial<ApiError> }
      throw new ApiRequestError(e.statusCode ?? 500, e.data?.error?.message ?? 'Sunucuya ulaşılamadı. Express API (npm run api) çalışıyor mu?')
    }
  }

  return {
    get: <T, M = undefined>(path: string, query?: Query) => request<T, M>(path, { query }),
    post: <T>(path: string, body: object) => request<T>(path, { method: 'POST', body })
  }
}
