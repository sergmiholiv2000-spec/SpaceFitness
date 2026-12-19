/**
 * Реэкспорт из общего пакета @zhmi/core.
 * Держим этот файл как тонкий адаптер, чтобы существующие импорты
 * (`../lib/reactions`) продолжали работать, а логика жила в одном месте.
 */

export {
  REACTIONS,
  react,
  MOOD_LABELS,
  type CatPose,
  type EventType,
  type Mood,
  type Reaction,
} from '@zhmi/core'
