import { type ApiEvent, parseBody, ok, badRequest, serverError } from '../../shared/http'
import {
  react,
  REACTIONS,
  type EventType,
  type Mood,
} from '../../shared/reactions'

/**
 * /reactions — движок шуточных реакций Толика.
 * GET  — словарь всех реакций (для фронтенда)
 * POST { event, mood } — получить конкретную реплику и позу кота
 */
export async function handler(event: ApiEvent) {
  try {
    if (event.httpMethod === 'OPTIONS') return ok({})

    if (event.httpMethod === 'GET') {
      return ok({ reactions: REACTIONS })
    }

    if (event.httpMethod === 'POST') {
      const b = parseBody<{ event?: EventType; mood?: Mood }>(event)
      if (!b.event) return badRequest('Нужно поле event')
      const mood: Mood = b.mood ?? 'friendly'
      return ok(react(b.event, mood))
    }

    return badRequest('Метод не поддерживается')
  } catch (e) {
    console.error(e)
    return serverError()
  }
}
