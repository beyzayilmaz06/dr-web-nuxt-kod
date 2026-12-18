// GET /api/site  ->  header, menü (kategoriler) ve footer verisi. Her sayfada lazım olan ortak veri.
import { getSite } from '../utils/shop.js'

export default defineEventHandler(() => getSite())
