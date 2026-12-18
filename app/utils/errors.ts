// Yardımcı: API hatasını Nuxt hata sayfasına çevirir. 404 gelirse "Sayfa bulunamadı" gösterilir.
import { ApiRequestError } from '~/composables/useApi'

export function toPageError (err: unknown, notFoundMessage = 'Sayfa bulunamadı') {
  // useAsyncData hatayı NuxtError'a sarar; statusCode alanı iki durumda da vardır
  const status = err instanceof ApiRequestError ? err.status : (err as { statusCode?: number } | null)?.statusCode ?? 500
  return createError({
    statusCode: status === 404 ? 404 : 500,
    // HTTP durum metni sadece ASCII olabilir; Türkçe metin "message" alanında
    statusMessage: status === 404 ? 'Not Found' : 'Server Error',
    message: status === 404 ? notFoundMessage : 'Veri yüklenemedi',
    fatal: true
  })
}

/** ?yonlendir= adresi sadece site içi olabilir ("//baska-site.com" gibi dış adresler reddedilir) */
export const safeRedirect = (value: unknown, fallback = '/hesabim'): string =>
  typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : fallback
