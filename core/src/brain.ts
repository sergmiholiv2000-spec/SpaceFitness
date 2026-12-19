/**
 * Мозг кота Толика: конечный автомат состояний + нужды + память.
 *
 * Полностью чистый и детерминированный при фиксированном seed и clock —
 * это делает его тестируемым (Vitest) и переносимым на backend.
 *
 * Использование:
 *   const brain = createBrain({ tone: 'friendly', seed: 1 })
 *   brain.dispatch({ type: 'personal_record' })  // → CatIntent
 *   brain.tick(Date.now())                        // → CatIntent | null
 */

import type {
  BrainEvent,
  BrainSnapshot,
  CatIntent,
  CatMood,
  CatState,
  EventType,
  Mood,
  Needs,
} from './types.js'
import { react } from './reactions.js'
import {
  applyEvent,
  applyTick,
  initialNeeds,
} from './needs.js'
import { computeMood } from './mood.js'
import {
  initialMemory,
  markSaid,
  rollDay,
} from './memory.js'

/** Сколько мс Толик показывает реакцию/празднование, прежде чем вернуться в idle. */
const REACT_MS = 6000
const CELEBRATE_MS = 9000
/** Через сколько тиков без событий уходим спать. */
const SLEEP_AFTER_IDLE_TICKS = 40
/** Порог «недовольства» по нужде care при пропусках. */
const SULK_CARE = 80

export type BrainOptions = {
  /** Тон общения (настройка тренера). */
  tone?: Mood
  /** Seed для детерминированного рандома idle-цикла. */
  seed?: number
  /** Часы (для тестов). */
  clock?: () => number
}

export type Brain = {
  dispatch(e: BrainEvent): CatIntent
  /** Плановый тик. Возвращает intent, если есть смена (иначе null). */
  tick(now?: number): CatIntent | null
  snapshot(): BrainSnapshot
  /** Восстановить состояние (например, из localStorage). */
  restore(s: Partial<BrainSnapshot>): void
  subscribe(fn: (i: CatIntent) => void): () => void
}

/** Простой детерминированный ПРНГ (mulberry32). */
function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const IDLE_LINES: Record<CatMood, string[]> = {
  sleepy: ['Zzz…', 'Ещё пять минуточек…', 'Ммм… подъём в 6 утра…'],
  chill: ['Так, где мои гантели…', 'Дышим ровно.', 'Работаем по плану.'],
  playful: ['Эй, не отлынивай! 😸', 'Погнали, будет весело!', 'Я в форме, а ты?'],
  proud: ['Смотри, какие мы молодцы.', 'Ещё чуть-чуть — и рекорд.', 'Я горжусь!'],
  grumpy: ['Ну и где тебя носит?', 'Хм. Я всё вижу.', 'Обиделся. Немного.'],
  drill: ['РАВНЯЙСЬ!', 'Не слышу счёт, боец!', 'Отдых — по команде!'],
}

export function createBrain(opts: BrainOptions = {}): Brain {
  const clock = opts.clock ?? (() => Date.now())
  const tone: Mood = opts.tone ?? 'friendly'
  const rand = rng(opts.seed ?? Math.floor(Math.random() * 1e9))

  let state: CatState = 'idle'
  let needs: Needs = initialNeeds()
  let memory = initialMemory()
  let idleTicks = 0
  let stateUntil = 0
  const listeners = new Set<(i: CatIntent) => void>()

  function mood(): CatMood {
    return computeMood(needs, {
      at: clock(),
      tone,
      missesInARow: memory.missesInARow,
    })
  }

  function poseFor(s: CatState, m: CatMood): CatIntent['pose'] {
    if (s === 'sleeping') return 'sleep'
    if (s === 'celebrating') return m === 'proud' ? 'record' : 'victory'
    if (s === 'sulking') return 'skip'
    if (s === 'reacting') return 'phone'
    // idle: мягкие позы
    if (m === 'sleepy') return 'sleep'
    if (m === 'grumpy') return 'skip'
    return 'motivation'
  }

  function emit(i: CatIntent): CatIntent {
    for (const fn of listeners) fn(i)
    return i
  }

  function build(trigger: string, over: Partial<CatIntent> = {}): CatIntent {
    const m = mood()
    return emit({
      state,
      mood: m,
      pose: poseFor(state, m),
      trigger,
      ...over,
    })
  }

  function toIdle(trigger = 'idle'): CatIntent {
    state = 'idle'
    return build(trigger)
  }

  function dispatch(e: BrainEvent): CatIntent {
    const at = 'at' in e && e.at ? e.at : clock()

    if (e.type === 'tick') return tickInternal(at)
    if (e.type === 'wake') {
      needs = { ...needs, energy: Math.min(100, needs.energy + 20) }
      return toIdle('wake')
    }
    if (e.type === 'enter_app') {
      needs = applyEvent(needs, 'greeting')
      state = 'reacting'
      stateUntil = at + REACT_MS
      const r = react('greeting', tone)
      return build('enter_app', { line: r.line, title: r.title, audio: 'meow' })
    }
    if (e.type === 'idle_timeout') {
      state = 'sleeping'
      return build('idle_timeout', { fx: ['zzz'], audio: 'purr' })
    }

    // Обычное событие приложения.
    const ev = e.type as EventType
    needs = applyEvent(needs, ev)
    memory = rollDay(memory, at)

    // Обновляем память по событию.
    if (ev === 'session_completed') {
      memory = { ...memory, missesInARow: 0, streakWeeks: memory.streakWeeks + 1 }
    }
    if (ev === 'session_skipped') {
      memory = { ...memory, missesInARow: memory.missesInARow + 1 }
    }
    if (ev === 'personal_record') {
      memory = { ...memory, lastRecordAt: new Date(at).toISOString() }
    }

    const r = react(ev, tone)
    const isCelebration = ev === 'personal_record' || ev === 'monthly_progress'
    state = isCelebration ? 'celebrating' : 'reacting'
    stateUntil = at + (isCelebration ? CELEBRATE_MS : REACT_MS)
    memory = markSaid(memory, ev)

    return build(ev, {
      line: r.line,
      title: r.title,
      fx: isCelebration ? ['confetti', 'sparkle'] : ['sparkle'],
      audio: isCelebration ? 'growl' : 'meow',
      durationMs: isCelebration ? CELEBRATE_MS : REACT_MS,
    })
  }

  function tickInternal(now: number): CatIntent {
    // Возврат из временного состояния.
    if (state !== 'idle' && state !== 'sleeping' && now >= stateUntil) {
      return toIdle('react_done')
    }

    idleTicks += 1
    needs = applyTick(needs, now, idleTicks)

    // Уход в сон при долгом бездействии.
    if (state === 'idle' && idleTicks >= SLEEP_AFTER_IDLE_TICKS) {
      state = 'sleeping'
      return build('fall_asleep', { fx: ['zzz'] })
    }

    // Недовольство при накопленной заботе и пропусках.
    if (state === 'idle' && needs.care > SULK_CARE && memory.missesInARow >= 2) {
      state = 'sulking'
      return build('sulk', { fx: ['shake'] })
    }

    // В снах и недовольстве тихо — только поворот настроения.
    if (state === 'sleeping' || state === 'sulking') {
      return build('tick_' + state)
    }

    // В idle изредка «подаём голос».
    if (state === 'idle' && rand() < 0.15) {
      const lines = IDLE_LINES[mood()]
      return build('idle_voice', { line: lines[Math.floor(rand() * lines.length)] })
    }

    return build('tick')
  }

  function tick(now = clock()): CatIntent | null {
    const prevState = state
    const i = tickInternal(now)
    // Возвращаем только если что-то реально изменилось (сменилось состояние,
    // есть реплика/эффекты), чтобы не дёргать рендер каждый тик.
    if (i.state !== prevState || i.line || i.fx) return i
    return null
  }

  function snapshot(): BrainSnapshot {
    return { state, mood: mood(), needs: { ...needs }, memory: { ...memory } }
  }

  function restore(s: Partial<BrainSnapshot>): void {
    if (s.state) state = s.state
    if (s.needs) needs = { ...s.needs }
    if (s.memory) memory = { ...s.memory }
    stateUntil = 0
    idleTicks = 0
  }

  function subscribe(fn: (i: CatIntent) => void): () => void {
    listeners.add(fn)
    return () => listeners.delete(fn)
  }

  return { dispatch, tick, snapshot, restore, subscribe }
}
