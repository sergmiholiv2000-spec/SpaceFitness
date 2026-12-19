import { useState } from 'react'
import Cat, { type CatPose } from './Cat'

type Mood = {
  id: string
  label: string
  emoji: string
  quote: string
  sub: string
  pose: CatPose
}

const MOODS: Mood[] = [
  {
    id: 'friendly',
    label: 'Дружелюбный',
    emoji: '😺',
    quote: '«Отличная работа, дружище! Ещё подход — и ты герой дня.»',
    sub: 'Толик дружелюбно улыбается и показывает лайк вверх. 👍',
    pose: 'motivation',
  },
  {
    id: 'sassy',
    label: 'Дерзкий',
    emoji: '😼',
    quote: '«Серьёзно? Это всё, на что ты способен? Я даже не вспотел.»',
    sub: 'Толик прищурился и скептически поднял одну бровь. 😏',
    pose: 'phone',
  },
  {
    id: 'sergeant',
    label: 'Сержант',
    emoji: '😾',
    quote: '«ЛОЖИСЬ! ОТЖИМАЙСЯ! Я не слышу счёт, боец!»',
    sub: 'Толик орёт команды и роняет гантель от избытка чувств. 😤',
    pose: 'skip',
  },
]

export default function Motivation() {
  const [mood, setMood] = useState<Mood>(MOODS[0])
  const [pulse, setPulse] = useState(0)

  const pick = (m: Mood) => {
    setMood(m)
    setPulse((p) => p + 1)
  }

  return (
    <section className="section motivation" id="motivation">
      <div className="container">
        <div className="motivation__card">
          <div className="motivation__left">
            <p className="eyebrow eyebrow--lime">Шуточная фишка</p>
            <h2 className="motivation__title">Режим мотивации</h2>
            <p className="motivation__text">
              Переключатель тона, который видит клиент. По умолчанию —
              дружелюбный. Меняется в настройках тренера, с согласия клиента.
            </p>

            <div className="mood-switch" role="tablist" aria-label="Режим мотивации">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={mood.id === m.id}
                  className={`mood ${mood.id === m.id ? 'mood--active' : ''}`}
                  onClick={() => pick(m)}
                >
                  <span aria-hidden="true">{m.emoji}</span>
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="motivation__right" aria-live="polite">
            <div className="motivation__preview">
              <div className="motivation__cat">
                <Cat pose={mood.pose} animateKey={pulse} />
              </div>
              <div className="motivation__bubble">
                <p className="motivation__quote">{mood.quote}</p>
                <p className="motivation__sub">{mood.sub}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
