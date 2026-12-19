import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api, type Client } from '../../lib/api'
import { Card, Badge, Empty } from '../ui/Card'
import { Button } from '../ui/Button'
import { MOOD_LABELS, type Mood } from '@zhmi/core'

/** Список клиентов тренера + добавление. */
export default function Clients() {
  const qc = useQueryClient()
  const [adding, setAdding] = useState(false)
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: () => api.clients(),
    select: (d) => d.clients,
  })

  const add = useMutation({
    mutationFn: () => api.addClient(phone, name || undefined),
    onSuccess: () => {
      setPhone('')
      setName('')
      setAdding(false)
      void qc.invalidateQueries({ queryKey: ['clients'] })
    },
  })

  return (
    <div className="screen">
      <div className="screen__row">
        <h1 className="screen__title">Клиенты</h1>
        <Button variant="dark" onClick={() => setAdding((v) => !v)}>
          + Добавить
        </Button>
      </div>

      {adding && (
        <Card className="addclient">
          <label className="field">
            <span className="field__label">Телефон</span>
            <input
              className="field__input"
              inputMode="tel"
              placeholder="+7 999 000-00-00"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
          <label className="field">
            <span className="field__label">Имя</span>
            <input
              className="field__input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <Button block disabled={!phone || add.isPending} onClick={() => add.mutate()}>
            {add.isPending ? 'Добавляем…' : 'Добавить клиента'}
          </Button>
        </Card>
      )}

      {isLoading ? (
        <Card>Загружаем…</Card>
      ) : clients.length === 0 ? (
        <Empty title="Пока нет клиентов" hint="Добавь первого — Толик поможет его вести." />
      ) : (
        <div className="list">
          {clients.map((c: Client) => (
            <Card key={c.client_id} className="crow">
              <div className="crow__avatar" aria-hidden="true">
                {c.name?.[0]?.toUpperCase() ?? 'К'}
              </div>
              <div className="crow__main">
                <span className="crow__name">{c.name}</span>
                <span className="crow__phone">{c.phone}</span>
              </div>
              <Badge tone="lime">{MOOD_LABELS[(c.mood as Mood) ?? 'friendly']}</Badge>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
