/**
 * Толик — кот-качок. Движок шуточных реакций.
 * События приложения превращаются в реакцию маскота и реплику.
 *
 * Единый источник для web и backend (пакет @zhmi/core).
 */

import type { CatPose, EventType, Mood, Reaction } from './types.js'

export const REACTIONS: Record<EventType, Reaction> = {
  greeting: {
    event: 'greeting',
    pose: 'greet',
    title: 'Толик на связи',
    lines: {
      friendly: 'О, пришёл! Ну что, покажем, кто тут главный тренер? 💪',
      sassy: 'Явился. Ну ладно, посмотрим, на что ты способен.',
      sergeant: 'Встал, подтянулся! Работаем, боец!',
    },
  },
  session_completed: {
    event: 'session_completed',
    pose: 'victory',
    title: 'Клиент закрыл все подходы',
    lines: {
      friendly: 'Красавчик! Медаль ему, медаль! 🏅',
      sassy: 'Ну, неплохо. Для смертного.',
      sergeant: 'ЗАЧЁТ! Но расслабляться рано, боец!',
    },
  },
  session_skipped: {
    event: 'session_skipped',
    pose: 'skip',
    title: 'Пропуск тренировки',
    lines: {
      friendly: 'Гантель я уронил. От разочарования. 😾',
      sassy: 'Ага. «Забыл». Ну-ну.',
      sergeant: 'ПРОГУЛ?! Планка на 5 минут. Немедленно!',
    },
  },
  coach_silent_3d: {
    event: 'coach_silent_3d',
    pose: 'phone',
    title: 'Тренер 3 дня не писал',
    lines: {
      friendly: 'А позвонить? Ну хоть смсочку...',
      sassy: 'Он вообще живой? Или приседаниями занят?',
      sergeant: 'ТРЕНЕР! Доложить обстановку!',
    },
  },
  personal_record: {
    event: 'personal_record',
    pose: 'record',
    title: 'Новый личный рекорд',
    lines: {
      friendly: 'РВЁМ МАЙКУ! Это новый рекорд! 🦁',
      sassy: 'Вау. Я почти впечатлён. Почти.',
      sergeant: 'РЕКОРД! Так держать, боец!',
    },
  },
  empty_day: {
    event: 'empty_day',
    pose: 'sleep',
    title: 'Пустой день без клиентов',
    lines: {
      friendly: 'Zzz... разбуди, когда будет клиент...',
      sassy: 'Скукота. Даже мышцы затекли.',
      sergeant: 'Затишье перед боем. Всегда наготове!',
    },
  },
  monthly_progress: {
    event: 'monthly_progress',
    pose: 'progress',
    title: 'Прогресс за месяц вырос',
    lines: {
      friendly: 'Бицепс растёт — вместе с прогрессом! 💪',
      sassy: 'Могло быть больше. Но ок, прогресс есть.',
      sergeant: 'ЕСТЬ РОСТ! Продолжаем в том же духе!',
    },
  },
}

export const MOOD_LABELS: Record<Mood, string> = {
  friendly: 'Дружелюбный',
  sassy: 'Дерзкий',
  sergeant: 'Сержант',
}

/** Подобрать реакцию по событию и тону. */
export function react(
  event: EventType,
  mood: Mood = 'friendly',
): { pose: CatPose; title: string; line: string } {
  const r = REACTIONS[event] ?? REACTIONS.greeting
  return { pose: r.pose, title: r.title, line: r.lines[mood] ?? r.lines.friendly }
}
