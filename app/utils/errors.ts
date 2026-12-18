// Yardımcı: API hatasını Nuxt hata sayfasına çevirir. 404 gelirse "Sayfa bulunamadı" gösterilir.
import { ApiRequestError } from '~/composables/useApi'

export function toPageError (err: unknown, notFoundMessage = 'Sayfa bulunamadı') {
  const status = err instanceof ApiRequestError ? err.status : 500
  return createError({
    statusCode: status === 404 ? 404 : 500,
    statusMessage: status === 404 ? notFoundMessage : 'Veri yüklenemedi',
    fatal: true
  })
}
