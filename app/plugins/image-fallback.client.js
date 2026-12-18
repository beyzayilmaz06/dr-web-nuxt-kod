// İstemci eklentisi (sadece tarayıcıda çalışır, dosya adındaki ".client" bunu söyler).
// SSR sorunu: Sayfa sunucuda HTML olarak geldiğinde görseller, Vue tarayıcıda "uyanmadan" (hydration)
// önce yüklenmeye başlar. Dosyası olmayan bir görselin "error" olayı Vue dinleyicisi bağlanmadan
// gelirse, bileşendeki @error="..." (yedek logo / yedek kapak) hiç çalışmaz.
// Çözüm: Uygulama tarayıcıda açılınca yüklenemeyen görselleri bulup "error" olayını tekrar gönderiyoruz.
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:mounted', () => {
    document.querySelectorAll('img').forEach((img) => {
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) img.dispatchEvent(new Event('error'))
    })
  })
})
