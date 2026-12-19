import { Card, Empty } from '../ui/Card'
import { useSessions } from '../lib/sessions'

/** «Прогресс» — сводка и заглушки под графики/замеры/рекорды. */
export default function Progress() {
  const { data: sessions = [] } = useSessions()

  const done = sessions.filter((s) => s.status === 'completed').length
  const total = sessions.length
  const rate = total ? Math.round((done / total) * 100) : 0

  return (
    <div className="screen">
      <h1 className="screen__title">Прогресс</h1>

      <Card className="kpi">
        <div className="kpi__row">
          <div className="kpi__item">
            <span className="kpi__num">{done}</span>
            <span className="kpi__lbl">тренировок</span>
          </div>
          <div className="kpi__item">
            <span className="kpi__num">{rate}%</span>
            <span className="kpi__lbl">посещаемость</span>
          </div>
          <div className="kpi__item">
            <span className="kpi__num">0</span>
            <span className="kpi__lbl">рекордов</span>
          </div>
        </div>
      </Card>

      <h2 className="screen__h">Вес и замеры</h2>
      <Empty
        title="Здесь появятся графики"
        hint="Вес тела, замеры и динамика рабочих весов — в следующих версиях."
      />

      <h2 className="screen__h">Личные рекорды</h2>
      <Empty title="Рекордов пока нет" hint="Как только побьёшь PR — Толик порвёт майку. 🦁" />
    </div>
  )
}
