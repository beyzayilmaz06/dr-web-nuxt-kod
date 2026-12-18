// "npm start": derlenmiş Nuxt sunucusunu (npm run build) başlatır. Express API'yi package.json'daki komut ayrıca açar.
// Sunucu sadece 127.0.0.1 (bu bilgisayar) adresinde dinler: ağdaki başka cihazlar bağlanamaz.
process.env.HOST = process.env.HOST || '127.0.0.1'
process.env.PORT = process.env.PORT || '3000'
console.log(`D&R Nuxt sunucusu: http://${process.env.HOST}:${process.env.PORT}`)
await import('./.output/server/index.mjs')
