import { useMemo } from 'react'
import { Card } from '../ui/Card'
import { useSessions } from '../lib/sessions'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { TolikView } from '../tolik/TolikView'

function fmt(at: string) {
  return new Date(at).toLocaleString('ru-RU', {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Дашборд тренера: тренировки на сегодня + умные алерты. */
export default function Dashboard() {
  const { data: sessions = [] } = useSessions()
  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => api.clients(),
    select: (d) => d.clients,
  })

  const { todaySessions, planned, alerts } = useMemo(() => {
    const today = new Date().toDateString()
    const todaySessions = sessions.filter(
      (s) => new Date(s.scheduled_at).toDateString() === today,
    )
    const planned = sessions.filter((s) => s.status === 'planned').length
    const skipped = sessions.filter((s) => s.status === 'skipped').length

    // Умные подсказки (движок Толика): кому написать/кого похвалить.
    const alerts: { tone: string; text: string }[] = []
    if (skipped > 0)
      alerts.push({ tone: 'warn', text: `Пропусков: ${skipped}. Напомни клиентам.` })
    if (planned === 0 && clients.length > 0)
      alerts.push({ tone: 'bad', text: 'Нет запланированных тренировок.' })
    if (alerts.length === 0)
      alerts.push({ tone: 'good', text: 'Всё под контролем. Толик доволен. 😺' })

    return { todaySessions, planned, alerts }
  }, [sessions, clients])

  return (
    <div className="screen">
      <h1 className="screen__title">Обзор</h1>

      <TolikView className="tolik--home" />

      <Card className="kpi">
        <div className="kpi__row">
          <div className="kpi__item">
            <span className="kpi__num">{clients.length}</span>
            <span className="kpi__lbl">клиентов</span>
          </div>
          <div className="kpi__item">
            <span className="kpi__num">{planned}</span>
            <span className="kpi__lbl">в плане</span>
          </div>
          <div className="kpi__item">
            <span className="kpi__num">{todaySessions.length}</span>
            <span className="kpi__lbl">сегодня</span>
          </div>
        </div>
      </Card>

      <h2 className="screen__h">Подсказки Толика</h2>
      <div className="alerts">
        {alerts.map((a, i) => (
          <Card key={i} className={`alert alert--${a.tone}`}>
            {a.text}
          </Card>
        ))}
      </div>

      <h2 className="screen__h">Сегодня</h2>
      {todaySessions.length === 0 ? (
        <Card>Пустой день. Толик спит на скамье. 😴</Card>
      ) : (
        <div className="list">
          {todaySessions.map((s) => (
            <Card key={s.id} className="srow">
              <div className="srow__main">
                <span className="srow__title">{s.title}</span>
                <span className="srow__time">{fmt(s.scheduled_at)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
