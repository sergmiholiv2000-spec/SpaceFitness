/**
 * Общие типы «ЖМИ»: позы кота Толика, тоны общения, события, состояния
 * мозга и намерения (intent) для рендера.
 */

/** Визуальная поза Толика (совпадает с файлами web/public/cats). */
export type CatPose =
  | 'greet'
  | 'victory'
  | 'skip'
  | 'phone'
  | 'record'
  | 'sleep'
  | 'progress'
  | 'motivation'

/** Тон общения — настройка тренера, влияет только на реплики. */
export type Mood = 'friendly' | 'sassy' | 'sergeant'

/** События приложения, на которые реагирует Толик. */
export type EventType =
  | 'session_completed'
  | 'session_skipped'
  | 'coach_silent_3d'
  | 'personal_record'
  | 'empty_day'
  | 'monthly_progress'
  | 'greeting'

export type Reaction = {
  event: EventType
  pose: CatPose
  title: string
  /** Реплики Толика по тону мотивации. */
  lines: Record<Mood, string>
}

/* ───────────────────────────── Мозг ───────────────────────────── */

/** Эмоциональное состояние (вычисляется из нужд, не задаётся вручную). */
export type CatMood =
  | 'sleepy'
  | 'chill'
  | 'playful'
  | 'proud'
  | 'grumpy'
  | 'drill'

/** Состояние конечного автомата. */
export type CatState =
  | 'idle'
  | 'reacting'
  | 'celebrating'
  | 'sulking'
  | 'sleeping'

/** Эффекты поверх анимации. */
export type CatFx = 'confetti' | 'sparkle' | 'zzz' | 'shake'

export type CatAudio = 'meow' | 'purr' | 'growl' | null

/** Шкалы-нужды, 0..100. */
export type Needs = {
  energy: number
  hype: number
  boredom: number
  care: number
  pride: number
}

/** Сохраняемая память Толика. */
export type CatMemory = {
  /** Стрик клиента в неделях. */
  streakWeeks: number
  /** Сколько тренировок подряд пропущено. */
  missesInARow: number
  /** Последний личный рекорд (ISO), если был. */
  lastRecordAt: string | null
  /** Последний контакт тренера с клиентом (ISO). */
  lastCoachContactAt: string | null
  /** Последнее празднование (ISO). */
  lastCelebratedAt: string | null
  /** Реплики, уже показанные сегодня (id события), чтобы не повторяться. */
  saidToday: string[]
  /** Дата, к которой относится saidToday (YYYY-MM-DD). */
  saidTodayDate: string | null
}

/** Снимок мозга для отладки/сохранения. */
export type BrainSnapshot = {
  state: CatState
  mood: CatMood
  needs: Needs
  memory: CatMemory
}

/** Входное событие для мозга. */
export type BrainEvent =
  | { type: EventType; at?: number; payload?: unknown }
  | { type: 'tick'; at: number }
  | { type: 'wake'; at?: number }
  | { type: 'enter_app'; at?: number }
  | { type: 'idle_timeout'; at?: number }

/** Намерение — то, что рендерер должен показать. */
export type CatIntent = {
  state: CatState
  mood: CatMood
  /** Поза для PNG-фолбэка. */
  pose: CatPose
  /** Реплика Толика (может отсутствовать в чистом idle). */
  line?: string
  title?: string
  fx?: CatFx[]
  audio?: CatAudio
  /** Сколько держать состояние reacting/celebrating, мс. */
  durationMs?: number
  /** Триггер, из-за которого возник интент (для отладки). */
  trigger?: string
}
