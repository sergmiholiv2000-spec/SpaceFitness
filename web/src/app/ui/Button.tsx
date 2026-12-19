import type { ReactNode, ButtonHTMLAttributes } from 'react'

/** Кнопка приложения (mobile-first). */
export function Button({
  children,
  variant = 'primary',
  block = false,
  className = '',
  ...rest
}: {
  children: ReactNode
  variant?: 'primary' | 'ghost' | 'dark' | 'danger'
  block?: boolean
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={[
        'ui-btn',
        `ui-btn--${variant}`,
        block ? 'ui-btn--block' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </button>
  )
}
