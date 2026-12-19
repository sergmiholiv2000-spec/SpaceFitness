import { useState } from 'react'
import Cat, { type CatPose } from './Cat'
import { react, type EventType } from '../lib/reactions'

type Reaction = {
  id: string
  event: EventType
  icon: string
  title: string
  text: string
  pose: CatPose
}

const REACTIONS: Reaction[] = [
  {
    id: 'victory',
    event: 'session_completed',
    icon: '🏅',
    title: 'Клиент закрыл все подходы',
    text: 'Толик исполняет победный танец, конфетти, надевает медаль.',
    pose: 'victory',
  },
  {
    id: 'skip',
    event: 'session_skipped',
    icon: '🏋️',
    title: 'Пропуск тренировки',
    text: 'Толик роняет гантель и смотрит укоризненно из-под брови.',
    pose: 'skip',
  },
  {
    id: 'phone',
    event: 'coach_silent_3d',
    icon: '📱',
    title: 'Тренер 3 дня не писал',
    text: 'Толик выкатывает табличку «А позвонить?» и барабанит лапой.',
    pose: 'phone',
  },
  {
    id: 'record',
    event: 'personal_record',
    icon: '🔥',
    title: 'Новый личный рекорд',
    text: 'Толик рвёт майку (как Халк Хоган) и рычит от восторга.',
    pose: 'record',
  },
  {
    id: 'sleep',
    event: 'empty_day',
    icon: '😴',
    title: 'Пустой день без клиентов',
    text: 'Толик спит на скамье и тихонько храпит в углу экрана.',
    pose: 'sleep',
  },
  {
    id: 'progress',
    event: 'monthly_progress',
    icon: '📈',
    title: 'Прогресс за месяц вырос',
    text: 'Толик «качается» по стадиям — от котёнка до горы мышц.',
    pose: 'progress',
  },
]

export default function Reactions() {
  const [active, setActive] = useState<Reaction>(REACTIONS[0])
  const [pulse, setPulse] = useState(0)

  const pick = (r: Reaction) => {
    setActive(r)
    setPulse((p) => p + 1)
  }

  const line = react(active.event, 'friendly').line

  return (
    <section className="section reactions" id="reactions">
      <div className="container">
        <p className="eyebrow">Анимационная фишка</p>
        <h2 className="section__title">
          Толик реагирует на всё, что
          <br />
          происходит с клиентами
        </h2>
        <p className="section__lead">
          Каждое событие в приложении запускает анимацию маскота. Это превращает
          сухую таблицу в живой интерфейс с характером — и в то, что хочется
          скринить.
        </p>

        <div className="reactions__grid">
          <div className="reactions__cards">
            {REACTIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`rcard ${active.id === r.id ? 'rcard--active' : ''}`}
                onMouseEnter={() => pick(r)}
                onFocus={() => pick(r)}
                onClick={() => pick(r)}
                aria-pressed={active.id === r.id}
              >
                <span className="rcard__icon" aria-hidden="true">
                  {r.icon}
                </span>
                <span className="rcard__title">{r.title}</span>
                <span className="rcard__text">{r.text}</span>
              </button>
            ))}
          </div>

          <div className="reactions__stage" aria-live="polite">
            <div className="stage-card">
              <span className="stage-card__tag">
                {active.icon} {active.title}
              </span>
              <div className="stage-card__cat">
                <Cat pose={active.pose} animateKey={pulse} float />
              </div>
              <div className="stage-card__bubble">{line}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
