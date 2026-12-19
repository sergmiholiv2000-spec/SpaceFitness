import { useEffect, type ReactNode } from 'react'
import { Capacitor } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'
import { StatusBar, Style } from '@capacitor/status-bar'
import { SplashScreen } from '@capacitor/splash-screen'
import { Haptics, ImpactStyle } from '@capacitor/haptics'

/** Вибрация на майлстоуны (только натив). */
export async function hapticTap(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try {
    await Haptics.impact({ style: ImpactStyle.Light })
  } catch {
    /* плагин может быть недоступен */
  }
}

/**
 * Настройка нативной оболочки: статус-бар, splash, обработка кнопки «назад».
 * На вебе — no-op.
 */
export function MobileShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    // Кремовый фон → тёмные иконки статус-бара.
    StatusBar.setStyle({ style: Style.Light }).catch(() => {})
    StatusBar.setBackgroundColor({ color: '#F4F0EA' }).catch(() => {})
    SplashScreen.hide().catch(() => {})

    // Кнопка «назад» на Android: если не на корне — шаг назад по истории.
    const listener = CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) window.history.back()
      else CapacitorApp.exitApp()
    })

    return () => {
      listener.then((l) => l.remove())
    }
  }, [])

  return <>{children}</>
}
