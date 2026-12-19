import { useAuth } from '../auth/AuthContext'
import { TolikView } from '../tolik/TolikView'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { useSessions, nextSession, useUpdateSession } from '../lib/sessions'
import { useTolik } from '../tolik/TolikProvider'
import { hapticTap } from '../native/MobileShell'

function fmt(at: string) {
  const d = new Date(at)
  return d.toLocaleString('ru-RU', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** «Сегодня» — ближайшая тренировка, стрик и быстрые действия. */
export default function Today() {
  const { user } = useAuth()
  const { data: sessions = [], isLoading } = useSessions()
  const { fire } = useTolik()
  const update = useUpdateSession()
  const next = nextSession(sessions)

  const done = sessions.filter((s) => s.status === 'completed').length
  const missed = sessions.filter((s) => s.status === 'skipped').length

  function complete() {
    if (!next) return
    void hapticTap()
    update.mutate(
      { id: next.id, status: 'completed' },
      { onSuccess: () => fire('session_completed') },
    )
  }

  return (
    <div className="screen">
      <div className="screen__hello">
        <h1 className="screen__title">Привет{user?.name ? `, ${user.name}` : ''}! 👋</h1>
        <p className="screen__sub">Покажем, кто тут главный тренер?</p>
      </div>

      <TolikView className="tolik--home" />

      <Card className="streak">
        <span className="streak__flame" aria-hidden="true">
          🔥
        </span>
        <div>
          <p className="streak__num">Неделя в деле</p>
          <p className="streak__hint">
            Выполнено: {done} · Пропущено: {missed}
          </p>
        </div>
      </Card>

      <h2 className="screen__h">Ближайшая тренировка</h2>
      {isLoading ? (
        <Card>Загружаем расписание…</Card>
      ) : next ? (
        <Card className="next">
          <div className="next__head">
            <span className="next__title">{next.title}</span>
            <span className="next__dur">{next.duration_min} мин</span>
          </div>
          <p className="next__time">{fmt(next.scheduled_at)}</p>
          <div className="next__actions">
            <Button block onClick={complete} disabled={update.isPending}>
              {update.isPending ? 'Сохраняем…' : 'Отметить выполненной'}
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="next next--empty">
          Свободно! Толик отдыхает на скамье. 😴
        </Card>
      )}
    </div>
  )
}
