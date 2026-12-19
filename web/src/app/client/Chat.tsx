import { useState } from 'react'
import { Chat } from '../chat/Chat'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

const PEER_KEY = 'zhmi_coach_id'

/** Чат клиента с тренером. ID тренера вводится один раз и сохраняется. */
export default function ClientChat() {
  const [peerId, setPeerId] = useState<string | null>(
    typeof localStorage !== 'undefined' ? localStorage.getItem(PEER_KEY) : null,
  )
  const [input, setInput] = useState('')

  if (!peerId) {
    return (
      <div className="screen">
        <h1 className="screen__title">Чат с тренером</h1>
        <Card>
          <p className="screen__sub">
            В бете введи ID тренера, чтобы открыть переписку.
          </p>
          <label className="field">
            <span className="field__label">ID тренера</span>
            <input
              className="field__input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="например, coach-123"
            />
          </label>
          <Button
            block
            disabled={!input.trim()}
            onClick={() => {
              localStorage.setItem(PEER_KEY, input.trim())
              setPeerId(input.trim())
            }}
          >
            Открыть чат
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="screen screen--chat">
      <h1 className="screen__title">Чат с тренером</h1>
      <Chat peerId={peerId} />
    </div>
  )
}
