import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { api, getToken, loadToken, setToken, type Role } from '../../lib/api'

export type AuthUser = { id: string; role: Role; name: string }

type AuthState = {
  user: AuthUser | null
  ready: boolean
  login: (phone: string, role: Role, name?: string) => Promise<AuthUser>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

const USER_KEY = 'zhmi_user'

function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [ready, setReady] = useState(false)

  // При старте подтягиваем токен и профиль из хранилища.
  useEffect(() => {
    let alive = true
    ;(async () => {
      const t = await loadToken()
      const stored = t ? readStoredUser() : null
      if (alive) {
        setUser(stored)
        setReady(true)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const login = useCallback(async (phone: string, role: Role, name?: string) => {
    const res = await api.auth(phone, role, name)
    await setToken(res.token)
    localStorage.setItem(USER_KEY, JSON.stringify(res.user))
    setUser(res.user)
    return res.user
  }, [])

  const logout = useCallback(async () => {
    await setToken(null)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  const value = useMemo<AuthState>(
    () => ({ user, ready, login, logout }),
    [user, ready, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth должен вызываться внутри AuthProvider')
  return ctx
}

export { getToken }
