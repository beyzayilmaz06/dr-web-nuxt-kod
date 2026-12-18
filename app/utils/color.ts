// Yazıdan sabit bir renk üretir (aynı yazı her zaman aynı renk). Görseli olmayan kutuların zemin rengi için.
const PALETTE = ['#084793', '#c2185b', '#2e7d32', '#ef6c00', '#6a1b9a', '#00838f', '#ad1457', '#283593', '#d84315', '#00695c', '#4e342e', '#1565c0']

export function colorFor (text: string): string {
  let h = 0
  for (const ch of text) h = (h * 31 + (ch.codePointAt(0) ?? 0)) >>> 0
  return PALETTE[h % PALETTE.length] ?? '#084793'
}
