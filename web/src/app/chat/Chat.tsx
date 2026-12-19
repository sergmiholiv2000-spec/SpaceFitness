import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api, type Message } from '../../lib/api'
import { useAuth } from '../auth/AuthContext'
import { useTolik } from '../tolik/TolikProvider'
import { Button } from '../ui/Button'

/**
 * Чат тренер ⇄ клиент. Толик периодически вставляет шуточные реплики
 * (стиль `app__msg--cat` с лендинга).
 */
export function Chat({ peerId }: { peerId: string }) {
  const { user } = useAuth()
  const { intent } = useTolik()
  const qc = useQueryClient()
  const [text, setText] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  const { data: messages = [] } = useQuery({
    queryKey: ['messages', peerId],
    queryFn: () => api.messages(peerId),
    select: (d) => d.messages,
    refetchInterval: 5000,
  })

  const send = useMutation({
    mutationFn: (t: string) => api.sendMessage(peerId, t),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['messages', peerId] })
    },
  })

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    send.mutate(text.trim())
    setText('')
  }

  return (
    <div className="chat">
      <div className="chat__stream">
        {messages.length === 0 && (
          <p className="chat__empty">Тут пока тихо. Напиши первым!</p>
        )}
        {messages.map((m: Message) => {
          const mine = m.sender_id === user?.id
          return (
            <div
              key={m.id}
              className={`msg ${mine ? 'msg--out' : 'msg--in'}`}
            >
              {m.text}
            </div>
          )
        })}
        {intent.line && (
          <div className="msg msg--cat">
            <span aria-hidden="true">🐱</span> Толик: «{intent.line}»
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form className="chat__form" onSubmit={submit}>
        <input
          className="chat__input"
          placeholder="Сообщение…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button type="submit" disabled={!text.trim() || send.isPending}>
          →
        </Button>
      </form>
    </div>
  )
}
