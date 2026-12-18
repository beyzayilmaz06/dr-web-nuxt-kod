// Hata yakalayıcılar: bütün hatalar aynı biçimde döner -> { error: { status, code, message } }
import type { NextFunction, Request, Response } from 'express'
import type { ApiError } from '../../../types'
import { HttpError } from '../utils/http'

/** Hiçbir route eşleşmezse */
export function notFoundHandler (req: Request, _res: Response, next: NextFunction): void {
  next(new HttpError(404, 'NOT_FOUND', `Böyle bir API ucu yok: ${req.method} ${req.path}`))
}

/** Express 5: async route'larda fırlatılan hatalar da buraya gelir (4 parametre = hata middleware'i) */
export function errorHandler (err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  let body: ApiError
  if (err instanceof HttpError) {
    body = { error: { status: err.status, code: err.code, message: err.message } }
  } else if (err instanceof SyntaxError) {
    body = { error: { status: 400, code: 'BAD_REQUEST', message: 'Geçersiz JSON gövdesi' } }
  } else {
    console.error('[api] beklenmeyen hata', err)
    body = { error: { status: 500, code: 'INTERNAL', message: 'Sunucu hatası' } }
  }
  res.status(body.error.status).json(body)
}
