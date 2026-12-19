import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import Login from './app/auth/Login'
import { RequireAuth } from './app/auth/RequireAuth'
import ClientCabinet from './app/client/ClientCabinet'
import CoachCabinet from './app/coach/CoachCabinet'

/**
 * Маршруты «ЖМИ»:
 *   /            — лендинг (презентация)
 *   /login       — вход по телефону
 *   /app/client  — кабинет клиента
 *   /app/coach   — кабинет тренера
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/app/client/*"
        element={
          <RequireAuth role="client">
            <ClientCabinet />
          </RequireAuth>
        }
      />
      <Route
        path="/app/coach/*"
        element={
          <RequireAuth role="coach">
            <CoachCabinet />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
