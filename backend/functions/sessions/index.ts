import {
  type ApiEvent,
  parseBody,
  bearer,
  ok,
  created,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  serverError,
} from '../../shared/http'
import { query, T } from '../../shared/db'
import { verifyToken } from '../../shared/auth'
import { react, type EventType } from '../../shared/reactions'

type SessionRow = {
  id: string
  client_id: string
  coach_id: string
  title: string
  scheduled_at: string
  status: string
  duration_min: number
}

/**
 * /sessions — расписание тренировок.
 * GET  ?from=&to=  — список (клиент видит только свои, тренер — по своим клиентам)
 * POST { clientId, title, scheduledAt, durationMin } — создать (только тренер)
 * PATCH { id, status } — обновить статус (completed | skipped) → реакция Толика
 */
export async function handler(event: ApiEvent) {
  try {
    if (event.httpMethod === 'OPTIONS') return ok({})
    const token = bearer(event)
    const user = token ? verifyToken(token) : null
    if (!user) return unauthorized()

    switch (event.httpMethod) {
      case 'GET':
        return list(event, user)
      case 'POST':
        return create(event, user)
      case 'PATCH':
        return update(event, user)
      default:
        return badRequest('Метод не поддерживается')
    }
  } catch (e) {
    console.error(e)
    return serverError()
  }
}

async function list(event: ApiEvent, user: { id: string; role: string }) {
  const q = event.queryStringParameters ?? {}
  const from = q.from ?? '1970-01-01T00:00:00Z'
  const to = q.to ?? '2999-01-01T00:00:00Z'

  const where =
    user.role === 'coach' ? 'coach_id = $uid' : 'client_id = $uid'

  const rows = await query<SessionRow>(
    `SELECT id, client_id, coach_id, title, scheduled_at, status, duration_min
       FROM sessions
      WHERE ${where}
        AND scheduled_at >= $from
        AND scheduled_at <= $to
      ORDER BY scheduled_at ASC;`,
    {
      $uid: T.utf8(user.id),
      $from: T.utf8(from),
      $to: T.utf8(to),
    },
  )
  return ok({ sessions: rows })
}

async function create(event: ApiEvent, user: { id: string; role: string }) {
  if (user.role !== 'coach') return forbidden('Только тренер создаёт тренировки')
  const b = parseBody<{
    clientId?: string
    title?: string
    scheduledAt?: string
    durationMin?: number
  }>(event)
  if (!b.clientId || !b.title || !b.scheduledAt) {
    return badRequest('Нужны clientId, title, scheduledAt')
  }
  const id = crypto.randomUUID()
  await query(
    `INSERT INTO sessions (id, client_id, coach_id, title, scheduled_at, status, duration_min)
     VALUES ($id, $client, $coach, $title, $at, "planned", $dur);`,
    {
      $id: T.utf8(id),
      $client: T.utf8(b.clientId),
      $coach: T.utf8(user.id),
      $title: T.utf8(b.title),
      $at: T.utf8(b.scheduledAt),
      $dur: T.uint32(b.durationMin ?? 60),
    },
  )
  return created({ id })
}

async function update(event: ApiEvent, user: { id: string; role: string }) {
  const b = parseBody<{ id?: string; status?: string }>(event)
  if (!b.id || !b.status) return badRequest('Нужны id и status')
  if (!['planned', 'completed', 'skipped'].includes(b.status)) {
    return badRequest('status: planned | completed | skipped')
  }

  const rows = await query<SessionRow>(
    `SELECT id, client_id, coach_id, title, scheduled_at, status, duration_min
       FROM sessions WHERE id = $id;`,
    { $id: T.utf8(b.id) },
  )
  const s = rows[0]
  if (!s) return notFound('Тренировка не найдена')
  if (user.role === 'coach' && s.coach_id !== user.id) return forbidden()
  if (user.role === 'client' && s.client_id !== user.id) return forbidden()

  await query(
    `UPDATE sessions SET status = $status WHERE id = $id;`,
    { $id: T.utf8(b.id), $status: T.utf8(b.status) },
  )

  const eventMap: Record<string, EventType> = {
    completed: 'session_completed',
    skipped: 'session_skipped',
  }
  const reaction = eventMap[b.status] ? react(eventMap[b.status]) : null

  return ok({ id: b.id, status: b.status, reaction })
}
