import { useState } from 'react'
import Cat, { type CatPose } from './Cat'

type Tab = {
  id: string
  label: string
  pose: CatPose
  heading: string
  text: string
  screen: 'schedule' | 'chat'
}

const TABS: Tab[] = [
  {
    id: 'client',
    label: 'Клиент',
    pose: 'greet',
    heading: 'Клиент видит только своё',
    text: 'Расписание тренировок, чат с тренером и шуточные реакции кота-кочка. Ничего лишнего — минимум, который не пугает.',
    screen: 'schedule',
  },
  {
    id: 'coach',
    label: 'Тренер',
    pose: 'phone',
    heading: 'Тренер ведёт всё из одного места',
    text: 'Клиенты, программы, тренировки, прогресс и переписка. События сами подсказывают, кому написать и кого похвалить.',
    screen: 'chat',
  },
]

const SCHEDULE = [
  { day: 'Пн', time: '19:00', name: 'Силовая · ноги', tag: 'Зал' },
  { day: 'Ср', time: '19:30', name: 'Верх тела', tag: 'Зал' },
  { day: 'Пт', time: '18:00', name: 'Кардио + растяжка', tag: 'Онлайн' },
]

export default function Cabinet() {
  const [tab, setTab] = useState<Tab>(TABS[0])

  return (
    <section className="section cabinet" id="cabinet">
      <div className="container">
        <p className="eyebrow">Продукт</p>
        <h2 className="section__title">Одно приложение — две роли</h2>
        <p className="section__lead">
          Логика тренер ⇄ клиент: тренер назначает, клиент выполняет, Толик
          комментирует. Всё в телефоне, ставится как PWA.
        </p>

        <div className="cabinet__grid">
          <div className="cabinet__side">
            <div className="role-switch" role="tablist" aria-label="Роль">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab.id === t.id}
                  className={`role ${tab.id === t.id ? 'role--active' : ''}`}
                  onClick={() => setTab(t)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <h3 className="cabinet__heading">{tab.heading}</h3>
            <p className="cabinet__text">{tab.text}</p>

            <ul className="cabinet__list">
              {tab.id === 'client' ? (
                <>
                  <li>Расписание тренировок</li>
                  <li>Чат с тренером</li>
                  <li>Реакции кота-кочка</li>
                </>
              ) : (
                <>
                  <li>База клиентов и программы</li>
                  <li>Прогресс и личные рекорды</li>
                  <li>Подсказки: кому написать</li>
                </>
              )}
            </ul>

            <div className="cabinet__cat">
              <Cat pose={tab.pose} animateKey={tab.id} />
            </div>
          </div>

          <div className="phone">
            <div className="phone__notch" aria-hidden="true" />
            <div className="phone__screen">
              <div className="app">
                <div className="app__bar">
                  <span className="app__logo">ЖМИ</span>
                  <span className="app__avatar" aria-hidden="true">
                    🐱
                  </span>
                </div>

                {tab.screen === 'schedule' ? (
                  <>
                    <p className="app__h">Моё расписание</p>
                    <div className="app__list">
                      {SCHEDULE.map((s) => (
                        <div className="app__row" key={s.day + s.time}>
                          <span className="app__day">{s.day}</span>
                          <span className="app__info">
                            <b>{s.name}</b>
                            <i>
                              {s.time} · {s.tag}
                            </i>
                          </span>
                          <span className="app__check" aria-hidden="true">
                            ✓
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="app__catline">
                      <span className="app__catline-emoji" aria-hidden="true">
                        🐱
                      </span>
                      <span>Толик: «Три тренировки — три победы!»</span>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="app__h">Чат с тренером</p>
                    <div className="app__chat">
                      <div className="app__msg app__msg--in">
                        Привет! Завтра силовая, готов?
                      </div>
                      <div className="app__msg app__msg--out">
                        Да, буду в 19:00 💪
                      </div>
                      <div className="app__msg app__msg--in">
                        Отлично, держи программу 👇
                      </div>
                      <div className="app__msg app__msg--cat">
                        🐱 Толик: «РВЁМ МАЙКУ, это лучший день!»
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
