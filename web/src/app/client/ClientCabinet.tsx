import { Routes, Route, Navigate } from 'react-router-dom'
import { TabBar, type TabItem } from '../ui/TabBar'
import Today from './Today'
import ClientSchedule from './Schedule'
import Progress from './Progress'
import ClientChat from './Chat'
import { useAuth } from '../auth/AuthContext'

const TABS: TabItem[] = [
  { to: '/app/client', label: 'Сегодня', icon: '🏠' },
  { to: '/app/client/schedule', label: 'Тренировки', icon: '📅' },
  { to: '/app/client/progress', label: 'Прогресс', icon: '📈' },
  { to: '/app/client/chat', label: 'Чат', icon: '💬' },
]

/** Кабинет клиента: минимум, который не пугает. */
export default function ClientCabinet() {
  const { user, logout } = useAuth()

  return (
    <div className="cab">
      <header className="cab__top">
        <div className="cab__brand">
          <span className="cab__logo">ЖМИ</span>
          <span className="cab__role">клиент</span>
        </div>
        <button className="cab__logout" onClick={() => void logout()}>
          {user?.name || 'Профиль'}
        </button>
      </header>

      <main className="cab__body">
        <Routes>
          <Route index element={<Today />} />
          <Route path="schedule" element={<ClientSchedule />} />
          <Route path="progress" element={<Progress />} />
          <Route path="chat" element={<ClientChat />} />
          <Route path="*" element={<Navigate to="/app/client" replace />} />
        </Routes>
      </main>

      <TabBar items={TABS} />
    </div>
  )
}
