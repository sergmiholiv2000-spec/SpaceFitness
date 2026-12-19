import { useSessions, useUpdateSession } from '../lib/sessions'
import { Card, Badge } from '../ui/Card'
import { Button } from '../ui/Button'
import { useTolik } from '../tolik/TolikProvider'

const STATUS: Record<string, { label: string; tone: 'good' | 'warn' | 'neutral' }> = {
  completed: { label: 'Выполнено', tone: 'good' },
  skipped: { label: 'Пропущено', tone: 'warn' },
  planned: { label: 'Запланировано', tone: 'neutral' },
}

function fmt(at: string) {
  return new Date(at).toLocaleString('ru-RU', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** «Расписание» клиента со статусами и возможностью отметить. */
export default function Schedule() {
  const { data: sessions = [], isLoading } = useSessions()
  const update = useUpdateSession()
  const { fire } = useTolik()

  return (
    <div className="screen">
      <h1 className="screen__title">Мои тренировки</h1>

      {isLoading ? (
        <Card>Загружаем…</Card>
      ) : sessions.length === 0 ? (
        <Card>Пока пусто. Тренер ещё не назначил тренировки.</Card>
      ) : (
        <div className="list">
          {sessions.map((s) => {
            const st = STATUS[s.status]
            return (
              <Card key={s.id} className="srow">
                <div className="srow__main">
                  <span className="srow__title">{s.title}</span>
                  <span className="srow__time">{fmt(s.scheduled_at)}</span>
                </div>
                <div className="srow__side">
                  <Badge tone={st.tone}>{st.label}</Badge>
                  {s.status === 'planned' && (
                    <div className="srow__btns">
                      <Button
                        variant="primary"
                        onClick={() =>
                          update.mutate(
                            { id: s.id, status: 'completed' },
                            { onSuccess: () => fire('session_completed') },
                          )
                        }
                      >
                        ✓
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() =>
                          update.mutate(
                            { id: s.id, status: 'skipped' },
                            { onSuccess: () => fire('session_skipped') },
                          )
                        }
                      >
                        ✕
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
