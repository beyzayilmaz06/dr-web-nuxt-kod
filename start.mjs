// "npm start": derlenmiş (npm run build) sunucuyu başlatır.
// Sunucu sadece 127.0.0.1 (bu bilgisayar) adresinde dinler: ağdaki başka cihazlar bağlanamaz.
// (Bu, firewall'un ilk katmanıdır; ikinci katman server/middleware/01.firewall.js'teki kurallardır.)
process.env.HOST = process.env.HOST || '127.0.0.1'
process.env.PORT = process.env.PORT || '3000'
console.log(`D&R sunucusu: http://${process.env.HOST}:${process.env.PORT}`)
await import('./.output/server/index.mjs')
