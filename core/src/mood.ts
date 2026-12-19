/**
 * Настроение Толика — производная от нужд и внешнего контекста.
 * Тон общения (friendly/sassy/sergeant) на эмоцию не влияет: это отдельная
 * настройка, меняющая только реплики.
 */

import type { CatMood, Mood, Needs } from './types.js'
import { isNight } from './needs.js'

export type MoodContext = {
  at: number
  /** Активен ли тон «сержант» — тогда Толик в режиме drill. */
  tone: Mood
  /** Сколько тренировок подряд пропущено. */
  missesInARow: number
}

/** Вычислить настроение по нуждам и контексту. */
export function computeMood(n: Needs, ctx: MoodContext): CatMood {
  if (n.energy < 25 || isNight(ctx.at)) return 'sleepy'
  if (ctx.tone === 'sergeant' && n.hype > 30) return 'drill'
  if (ctx.missesInARow >= 2 || (n.care > 75 && n.pride < 40)) return 'grumpy'
  if (n.pride > 70 && n.hype > 45) return 'proud'
  if (n.hype > 65 && n.boredom < 40) return 'playful'
  return 'chill'
}

/** Человекочитаемая подпись настроения (для отладки/UI). */
export const MOOD_TEXT: Record<CatMood, string> = {
  sleepy: 'Сонный',
  chill: 'Спокойный',
  playful: 'Игривый',
  proud: 'Гордый',
  grumpy: 'Недовольный',
  drill: 'В режиме сержанта',
}
