import {
  type ApiEvent,
  parseBody,
  bearer,
  ok,
  created,
  badRequest,
  unauthorized,
  forbidden,
  serverError,
} from '../../shared/http'
import { query, T } from '../../shared/db'
import { verifyToken } from '../../shared/auth'

type ClientRow = {
  client_id: string
  name: string
  phone: string
  mood: string
  created_at: string
}

/**
 * /clients — база клиентов тренера.
 * GET  — список клиентов тренера
 * POST { phone, name } — добавить клиента по телефону
 */
export async function handler(event: ApiEvent) {
  try {
    if (event.httpMethod === 'OPTIONS') return ok({})
    const token = bearer(event)
    const user = token ? verifyToken(token) : null
    if (!user) return unauthorized()
    if (user.role !== 'coach') return forbidden('Только для тренера')

    if (event.httpMethod === 'GET') return list(user.id)
    if (event.httpMethod === 'POST') return add(event, user.id)
    return badRequest('Метод не поддерживается')
  } catch (e) {
    console.error(e)
    return serverError()
  }
}

async function list(coachId: string) {
  const rows = await query<ClientRow>(
    `SELECT c.client_id AS client_id, u.name AS name, u.phone AS phone,
            c.mood AS mood, c.created_at AS created_at
       FROM clients c
       JOIN users u ON u.id = c.client_id
      WHERE c.coach_id = $coach
      ORDER BY c.created_at DESC;`,
    { $coach: T.utf8(coachId) },
  )
  return ok({ clients: rows })
}

async function add(event: ApiEvent, coachId: string) {
  const b = parseBody<{ phone?: string; name?: string }>(event)
  if (!b.phone) return badRequest('Нужен телефон клиента')

  const digits = b.phone.replace(/\D/g, '')
  const normalized = digits.startsWith('8') && digits.length === 11
    ? '+7' + digits.slice(1)
    : digits.length === 10
      ? '+7' + digits
      : b.phone

  let rows = await query<{ id: string }>(
    `SELECT id FROM users WHERE phone = $phone;`,
    { $phone: T.utf8(normalized) },
  )
  let clientId = rows[0]?.id
  if (!clientId) {
    clientId = crypto.randomUUID()
    await query(
      `INSERT INTO users (id, phone, role, name, created_at)
       VALUES ($id, $phone, "client", $name, CurrentUtcTimestamp());`,
      {
        $id: T.utf8(clientId),
        $phone: T.utf8(normalized),
        $name: T.utf8(b.name ?? 'Клиент'),
      },
    )
  }

  await query(
    `INSERT INTO clients (coach_id, client_id, mood, created_at)
     VALUES ($coach, $client, "friendly", CurrentUtcTimestamp());`,
    {
      $coach: T.utf8(coachId),
      $client: T.utf8(clientId),
    },
  )
  return created({ clientId })
}
