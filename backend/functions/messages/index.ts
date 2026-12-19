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

type MessageRow = {
  id: string
  coach_id: string
  client_id: string
  sender_id: string
  text: string
  created_at: string
}

/**
 * /messages — чат тренер ⇄ клиент.
 * GET  ?peerId=&since= — история переписки с собеседником
 * POST { peerId, text } — отправить сообщение
 */
export async function handler(event: ApiEvent) {
  try {
    if (event.httpMethod === 'OPTIONS') return ok({})
    const token = bearer(event)
    const user = token ? verifyToken(token) : null
    if (!user) return unauthorized()

    if (event.httpMethod === 'GET') return list(event, user)
    if (event.httpMethod === 'POST') return send(event, user)
    return badRequest('Метод не поддерживается')
  } catch (e) {
    console.error(e)
    return serverError()
  }
}

/** Возвращает пару (coachId, clientId) для диалога. */
function pair(user: { id: string; role: string }, peerId: string) {
  return user.role === 'coach'
    ? { coachId: user.id, clientId: peerId }
    : { coachId: peerId, clientId: user.id }
}

async function list(event: ApiEvent, user: { id: string; role: string }) {
  const q = event.queryStringParameters ?? {}
  if (!q.peerId) return badRequest('Нужен peerId')
  const { coachId, clientId } = pair(user, q.peerId)

  const rows = await query<MessageRow>(
    `SELECT id, coach_id, client_id, sender_id, text, created_at
       FROM messages
      WHERE coach_id = $coach AND client_id = $client
      ORDER BY created_at ASC
      LIMIT 200;`,
    {
      $coach: T.utf8(coachId),
      $client: T.utf8(clientId),
    },
  )
  return ok({ messages: rows })
}

async function send(event: ApiEvent, user: { id: string; role: string }) {
  const b = parseBody<{ peerId?: string; text?: string }>(event)
  if (!b.peerId || !b.text?.trim()) return badRequest('Нужны peerId и text')

  const { coachId, clientId } = pair(user, b.peerId)
  // Клиент может писать только своему тренеру — проверим связь.
  if (user.role === 'client') {
    const link = await query(
      `SELECT client_id FROM clients WHERE client_id = $client AND coach_id = $coach;`,
      {
        $client: T.utf8(user.id),
        $coach: T.utf8(b.peerId),
      },
    )
    if (!link.length) return forbidden('Этот тренер не ведёт вас')
  }

  const id = crypto.randomUUID()
  await query(
    `INSERT INTO messages (id, coach_id, client_id, sender_id, text, created_at)
     VALUES ($id, $coach, $client, $sender, $text, CurrentUtcTimestamp());`,
    {
      $id: T.utf8(id),
      $coach: T.utf8(coachId),
      $client: T.utf8(clientId),
      $sender: T.utf8(user.id),
      $text: T.utf8(b.text.trim()),
    },
  )
  return created({ id })
}
