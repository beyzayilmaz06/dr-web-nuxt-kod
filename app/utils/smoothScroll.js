// Yardımcı: Yatay listeyi KAYARAK kaydırır (requestAnimationFrame ile, 450 ms).
// Tarayıcının "behavior: smooth" ayarına bağlı kalmaz; bazı Windows/Chrome ayarlarında
// smooth kaydırma kapalı olduğu için listeler animasyonsuz atlıyordu.
export function smoothScrollBy (el, dx, duration = 450) {
  if (!el) return
  const start = el.scrollLeft
  const max = el.scrollWidth - el.clientWidth
  // Sona gelindiyse başa, baştaysa sona sar (gerçek sitedeki gibi döngü)
  let target = start + dx
  if (dx > 0 && start >= max - 2) target = 0
  else if (dx < 0 && start <= 2) target = max
  target = Math.max(0, Math.min(max, target))
  const snap = el.style.scrollSnapType
  el.style.scrollSnapType = 'none' // animasyon sırasında yapışma (snap) kapalı
  const t0 = performance.now()
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
  const step = (now) => {
    const t = Math.min(1, (now - t0) / duration)
    el.scrollLeft = start + (target - start) * ease(t)
    if (t < 1) requestAnimationFrame(step)
    else el.style.scrollSnapType = snap
  }
  requestAnimationFrame(step)
}
