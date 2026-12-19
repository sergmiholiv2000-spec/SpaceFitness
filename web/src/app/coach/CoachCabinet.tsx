import { Routes, Route, Navigate } from 'react-router-dom'
import { TabBar, type TabItem } from '../ui/TabBar'
import Dashboard from './Dashboard'
import Clients from './Clients'
import CoachSchedule from './Schedule'
import { useAuth } from '../auth/AuthContext'

const TABS: TabItem[] = [
  { to: '/app/coach', label: 'Обзор', icon: '📊' },
  { to: '/app/coach/clients', label: 'Клиенты', icon: '👥' },
  { to: '/app/coach/schedule', label: 'Расписание', icon: '📅' },
]

/** Кабинет тренера: всё в одном месте + умные подсказки. */
export default function CoachCabinet() {
  const { user, logout } = useAuth()

  return (
    <div className="cab">
      <header className="cab__top">
        <div className="cab__brand">
          <span className="cab__logo">ЖМИ</span>
          <span className="cab__role">тренер</span>
        </div>
        <button className="cab__logout" onClick={() => void logout()}>
          {user?.name || 'Профиль'}
        </button>
      </header>

      <main className="cab__body">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="clients" element={<Clients />} />
          <Route path="schedule" element={<CoachSchedule />} />
          <Route path="*" element={<Navigate to="/app/coach" replace />} />
        </Routes>
      </main>

      <TabBar items={TABS} />
    </div>
  )
}
