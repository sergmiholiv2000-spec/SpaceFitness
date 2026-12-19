/**
 * Память Толика: то, что переживает перезагрузку и позволяет ему не
 * повторяться и «помнить» контекст клиента.
 */

import type { CatMemory } from './types.js'

export function initialMemory(): CatMemory {
  return {
    streakWeeks: 0,
    missesInARow: 0,
    lastRecordAt: null,
    lastCoachContactAt: null,
    lastCelebratedAt: null,
    saidToday: [],
    saidTodayDate: null,
  }
}

/** YYYY-MM-DD по локальной дате. */
export function dayKey(at: number): string {
  const d = new Date(at)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

/** Сбросить «сказанное сегодня», если наступил новый день. */
export function rollDay(mem: CatMemory, at: number): CatMemory {
  const today = dayKey(at)
  if (mem.saidTodayDate === today) return mem
  return { ...mem, saidToday: [], saidTodayDate: today }
}

export function hasSaidToday(mem: CatMemory, id: string): boolean {
  return mem.saidToday.includes(id)
}

export function markSaid(mem: CatMemory, id: string): CatMemory {
  if (mem.saidToday.includes(id)) return mem
  return { ...mem, saidToday: [...mem.saidToday, id] }
}
