import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import type { Role } from '../../lib/api'

/** Защита маршрутов по роли: неавторизованных — на /login, чужих — на свой кабинет. */
export function RequireAuth({
  role,
  children,
}: {
  role: Role
  children: ReactNode
}) {
  const { user, ready } = useAuth()
  const location = useLocation()

  if (!ready) {
    return <div className="app-splash">Загружаем Толика…</div>
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  if (user.role !== role) {
    return (
      <Navigate
        to={user.role === 'coach' ? '/app/coach' : '/app/client'}
        replace
      />
    )
  }
  return <>{children}</>
}
