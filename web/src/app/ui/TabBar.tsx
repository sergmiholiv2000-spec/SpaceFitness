import { NavLink } from 'react-router-dom'
import type { ReactNode } from 'react'
import { hapticTap } from '../native/MobileShell'

export type TabItem = {
  to: string
  label: string
  icon: ReactNode
}

/** Нижний таб-бар с safe-area — основной способ навигации в приложении. */
export function TabBar({ items }: { items: TabItem[] }) {
  return (
    <nav className="tabbar" aria-label="Основная навигация">
      {items.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          end
          className={({ isActive }) =>
            `tabbar__item ${isActive ? 'tabbar__item--active' : ''}`
          }
          onClick={() => void hapticTap()}
        >
          <span className="tabbar__icon" aria-hidden="true">
            {it.icon}
          </span>
          <span className="tabbar__label">{it.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
