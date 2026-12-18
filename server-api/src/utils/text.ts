// Metin yardımcıları: Türkçe küçük harf ve adres (slug) üretimi.

/** Türkçe kurallarıyla küçük harfe çevirir ("İSTANBUL" -> "istanbul") */
export const norm = (text: unknown): string => String(text ?? '').toLocaleLowerCase('tr')

/** "Yapı Kredi Yayınları" -> "yapi-kredi-yayinlari" */
export const slugify = (text: string): string =>
  norm(text)
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/â/g, 'a')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
