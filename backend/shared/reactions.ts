/**
 * Реэкспорт движка реакций из общего пакета @zhmi/core.
 * Раньше словарь дублировался здесь — теперь единый источник.
 * esbuild бандлит ядро в каждую функцию, поэтому путь относительный.
 */

export {
  REACTIONS,
  react,
  type CatPose,
  type EventType,
  type Mood,
  type Reaction,
} from '../../core/src/index.js'
