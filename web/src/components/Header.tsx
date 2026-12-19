import { useEffect, useState } from 'react'

const NAV = [
  { label: 'Реакции Толика', href: '#reactions' },
  { label: 'Настроение', href: '#motivation' },
  { label: 'Кабинет', href: '#cabinet' },
  { label: 'Технологии', href: '#tech' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className={`header ${scrolled ? 'header--scrolled' : ''}`}>
      <div className="container header__inner">
        <a className="brand" href="#top" aria-label="ЖМИ — на главную">
          <span className="brand__mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="26" height="26">
              <circle cx="16" cy="16" r="15" fill="#E8A24A" />
              <ellipse cx="16" cy="19" rx="9" ry="8" fill="#F4B95E" />
              <path d="M7 11l4-5 5 4 5-4 4 5-3 3H10z" fill="#F4B95E" />
              <circle cx="12.5" cy="16" r="1.7" fill="#2a1c0c" />
              <circle cx="19.5" cy="16" r="1.7" fill="#2a1c0c" />
              <path d="M15 20h2l-1 1.4z" fill="#2a1c0c" />
            </svg>
          </span>
          <span className="brand__text">
            <b>ЖМИ</b>
            <i>кабинет тренера</i>
          </span>
        </a>

        <nav className="nav" aria-label="Основная навигация">
          {NAV.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header__actions">
          <a className="btn btn--dark btn--sm" href="/login">
            Войти
          </a>
        </div>

        <button
          className="burger"
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className={open ? 'burger__line burger__line--x1' : 'burger__line'} />
          <span className={open ? 'burger__line burger__line--x2' : 'burger__line'} />
          <span className={open ? 'burger__line burger__line--x3' : 'burger__line'} />
        </button>
      </div>

      {open && (
        <div className="mobile-menu" onClick={() => setOpen(false)}>
          <nav aria-label="Мобильная навигация">
            {NAV.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
            <a className="btn btn--dark" href="/login">
              Войти
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}
