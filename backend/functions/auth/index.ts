import {
  type ApiEvent,
  parseBody,
  ok,
  badRequest,
  serverError,
} from '../../shared/http'
import { query, T } from '../../shared/db'
import { signToken, type Role } from '../../shared/auth'

/**
 * POST /auth — вход по телефону.
 * Упрощённая бета-авторизация: код отправляется в ответе (в проде — через SMS).
 * body: { phone, role: 'coach' | 'client', name? }
 */
export async function handler(event: ApiEvent) {
  try {
    if (event.httpMethod === 'OPTIONS') return ok({})
    const { phone, role = 'coach', name } = parseBody<{
      phone?: string
      role?: Role
      name?: string
    }>(event)

    if (!phone) return badRequest('Укажите телефон')

    const normalized = normalizePhone(phone)
    const rows = await query<{ id: string; role: Role; name: string }>(
      `SELECT id, role, name FROM users WHERE phone = $phone;`,
      { $phone: T.utf8(normalized) },
    )

    let user = rows[0]
    if (!user) {
      const id = crypto.randomUUID()
      await query(
        `INSERT INTO users (id, phone, role, name, created_at)
         VALUES ($id, $phone, $role, $name, CurrentUtcTimestamp());`,
        {
          $id: T.utf8(id),
          $phone: T.utf8(normalized),
          $role: T.utf8(role),
          $name: T.utf8(name ?? 'Без имени'),
        },
      )
      user = { id, role, name: name ?? 'Без имени' }
    }

    const token = signToken({ id: user.id, role: user.role })
    return ok({ token, user: { id: user.id, role: user.role, name: user.name } })
  } catch (e) {
    console.error(e)
    return serverError('Не удалось выполнить вход')
  }
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 11 && digits.startsWith('8')) return '+7' + digits.slice(1)
  if (digits.length === 10) return '+7' + digits
  return phone.startsWith('+') ? phone : '+' + digits
}
