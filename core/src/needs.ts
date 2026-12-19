/**
 * Нужды Толика — «эмоциональные шкалы» 0..100. Меняются со временем (тик) и
 * от событий. Из них вычисляется настроение (см. mood.ts).
 */

import type { EventType, Needs } from './types.js'

export const NEEDS_MIN = 0
export const NEEDS_MAX = 100

export function initialNeeds(): Needs {
  return { energy: 80, hype: 50, boredom: 20, care: 20, pride: 50 }
}

const clamp = (v: number) =>
  Math.max(NEEDS_MIN, Math.min(NEEDS_MAX, Math.round(v)))

/** Ночь (по локальному часу): 23:00–06:00 — Толик клонится ко сну. */
export function isNight(at: number): boolean {
  const h = new Date(at).getHours()
  return h >= 23 || h < 6
}

/** Один плановый тик (~30 c реального времени). */
export function applyTick(n: Needs, at: number, idleTicks: number): Needs {
  const night = isNight(at)
  return {
    energy: clamp(n.energy + (night ? -2 : idleTicks > 4 ? -1 : +0.5)),
    hype: clamp(n.hype - 1),
    // Скука растёт, если долго нет событий.
    boredom: clamp(n.boredom + (idleTicks > 2 ? 2 : 0.5)),
    care: clamp(n.care + 0.5),
    pride: clamp(n.pride - 0.25),
  }
}

/** Влияние события на нужды. */
export function applyEvent(n: Needs, event: EventType): Needs {
  const d: Record<EventType, Partial<Record<keyof Needs, number>>> = {
    session_completed: { hype: +20, pride: +15, boredom: -30, energy: -5 },
    session_skipped: { care: +15, pride: -15, boredom: -10 },
    coach_silent_3d: { care: +25, boredom: -10 },
    personal_record: { hype: +30, pride: +25, boredom: -40, energy: +5 },
    empty_day: { boredom: +30, hype: -10 },
    monthly_progress: { pride: +20, hype: +10, boredom: -20 },
    greeting: { boredom: -10, energy: +5 },
  }
  const delta = d[event] ?? {}
  return {
    energy: clamp(n.energy + (delta.energy ?? 0)),
    hype: clamp(n.hype + (delta.hype ?? 0)),
    boredom: clamp(n.boredom + (delta.boredom ?? 0)),
    care: clamp(n.care + (delta.care ?? 0)),
    pride: clamp(n.pride + (delta.pride ?? 0)),
  }
}
