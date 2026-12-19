import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { useSessions } from '../lib/sessions'
import { Card, Badge } from '../ui/Card'
import { Button } from '../ui/Button'

function fmt(at: string) {
  return new Date(at).toLocaleString('ru-RU', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Расписание тренера: список тренировок + создание. */
export default function Schedule() {
  const { data: sessions = [] } = useSessions()
  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => api.clients(),
    select: (d) => d.clients,
  })
  const [open, setOpen] = useState(false)

  return (
    <div className="screen">
      <div className="screen__row">
        <h1 className="screen__title">Расписание</h1>
        <Button variant="dark" onClick={() => setOpen((v) => !v)}>
          + Тренировка
        </Button>
      </div>

      {open && <CreateSession clients={clients} onDone={() => setOpen(false)} />}

      <div className="list">
        {sessions.map((s) => (
          <Card key={s.id} className="srow">
            <div className="srow__main">
              <span className="srow__title">{s.title}</span>
              <span className="srow__time">{fmt(s.scheduled_at)}</span>
            </div>
            <Badge
              tone={
                s.status === 'completed'
                  ? 'good'
                  : s.status === 'skipped'
                    ? 'warn'
                    : 'neutral'
              }
            >
              {s.status === 'completed'
                ? 'Выполнено'
                : s.status === 'skipped'
                  ? 'Пропущено'
                  : 'В плане'}
            </Badge>
          </Card>
        ))}
      </div>
    </div>
  )
}

function CreateSession({
  clients,
  onDone,
}: {
  clients: { client_id: string; name: string }[]
  onDone: () => void
}) {
  const [clientId, setClientId] = useState(clients[0]?.client_id ?? '')
  const [title, setTitle] = useState('Силовая')
  const [at, setAt] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!clientId || !title || !at) return
    setBusy(true)
    setErr(null)
    try {
      await api.createSession({
        clientId,
        title,
        scheduledAt: new Date(at).toISOString(),
      })
      onDone()
      // Перезагружаем список.
      window.location.reload()
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Ошибка')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="addclient">
      <form onSubmit={submit}>
        <label className="field">
          <span className="field__label">Клиент</span>
          <select
            className="field__input"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
          >
            {clients.map((c) => (
              <option key={c.client_id} value={c.client_id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Название</span>
          <input
            className="field__input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="field">
          <span className="field__label">Когда</span>
          <input
            className="field__input"
            type="datetime-local"
            value={at}
            onChange={(e) => setAt(e.target.value)}
          />
        </label>
        {err && <p className="auth__error">{err}</p>}
        <Button type="submit" block disabled={busy || !clientId}>
          {busy ? 'Создаём…' : 'Создать'}
        </Button>
      </form>
    </Card>
  )
}
