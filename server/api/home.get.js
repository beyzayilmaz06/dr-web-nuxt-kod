// GET /api/home  ->  ana sayfanın bütün bölümleri (slider, Keşfet, ürün rafları, etkinlikler...)
import { getHome } from '../utils/shop.js'

export default defineEventHandler(() => getHome())
