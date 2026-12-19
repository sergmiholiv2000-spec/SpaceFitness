import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import type { Role } from '../../lib/api'
import { Button } from '../ui/Button'
import Cat from '../../components/Cat'

/** Вход по телефону. В бете код не нужен — роль выбирается явно. */
export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState<Role>('client')
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const user = await login(phone, role, name || undefined)
      navigate(user.role === 'coach' ? '/app/coach' : '/app/client', {
        replace: true,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось войти')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth">
      <div className="auth__hero">
        <Cat pose="greet" float width={160} />
        <h1 className="auth__title">Привет! Я Толик</h1>
        <p className="auth__lead">
          Помогу вести тренировки. Скажи, ты тренер или клиент?
        </p>
      </div>

      <form className="auth__form" onSubmit={submit}>
        <div className="auth__roles" role="tablist" aria-label="Роль">
          {(['client', 'coach'] as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={role === r}
              className={`auth__role ${role === r ? 'auth__role--active' : ''}`}
              onClick={() => setRole(r)}
            >
              {r === 'client' ? 'Я клиент' : 'Я тренер'}
            </button>
          ))}
        </div>

        <label className="field">
          <span className="field__label">Телефон</span>
          <input
            className="field__input"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+7 999 000-00-00"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </label>

        <label className="field">
          <span className="field__label">Как тебя зовут?</span>
          <input
            className="field__input"
            type="text"
            placeholder="Имя"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        {error && <p className="auth__error">{error}</p>}

        <Button type="submit" block disabled={busy || !phone}>
          {busy ? 'Входим…' : 'Войти'}
        </Button>

        <p className="auth__note">
          Без карты · Бета бесплатно · Данные в РФ
        </p>
      </form>
    </div>
  )
}
