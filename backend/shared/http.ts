/**
 * Помощники для ответов Cloud Function, вызываемой из API Gateway.
 * API Gateway ждёт объект { statusCode, headers, body, isBase64Encoded }.
 */

export type ApiEvent = {
  httpMethod?: string
  path?: string
  headers?: Record<string, string>
  queryStringParameters?: Record<string, string>
  body?: string
  isBase64Encoded?: boolean
}

export type ApiResponse = {
  statusCode: number
  headers: Record<string, string>
  body: string
  isBase64Encoded: boolean
}

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Max-Age': '86400',
}

export function json(statusCode: number, data: unknown): ApiResponse {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS },
    body: JSON.stringify(data),
    isBase64Encoded: false,
  }
}

export const ok = (data: unknown) => json(200, data)
export const created = (data: unknown) => json(201, data)
export const badRequest = (msg: string) => json(400, { error: msg })
export const unauthorized = (msg = 'Не авторизован') => json(401, { error: msg })
export const forbidden = (msg = 'Нет доступа') => json(403, { error: msg })
export const notFound = (msg = 'Не найдено') => json(404, { error: msg })
export const serverError = (msg = 'Внутренняя ошибка') => json(500, { error: msg })

export function parseBody<T = Record<string, unknown>>(event: ApiEvent): T {
  if (!event.body) return {} as T
  const raw = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf-8')
    : event.body
  try {
    return JSON.parse(raw) as T
  } catch {
    return {} as T
  }
}

export function bearer(event: ApiEvent): string | null {
  const h = event.headers ?? {}
  const key = Object.keys(h).find((k) => k.toLowerCase() === 'authorization')
  const value = key ? h[key] : undefined
  if (!value) return null
  const m = /^Bearer\s+(.+)$/i.exec(value.trim())
  return m ? m[1] : null
}
