import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Конфиг Capacitor: нативная оболочка «ЖМИ» для iOS/Android.
 * UI живёт в web/ и собирается Vite; Capacitor забирает web/dist.
 */
const config: CapacitorConfig = {
  appId: 'ru.zhmi.app',
  appName: 'ЖМИ',
  // Vite собирает сюда — эту папку Capacitor копирует в нативные проекты.
  webDir: 'dist',
  backgroundColor: '#F4F0EA',
  // Тёмный статус-бар не нужен — фон кремовый, контент тёмный.
  ios: {
    contentInset: 'always',
  },
  android: {
    // Разрешаем смешивание http при локальной разработке (dev-server).
    allowMixedContent: true,
  },
  server: {
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      backgroundColor: '#F4F0EA',
      showSpinner: false,
      launchAutoHide: true,
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
}

export default config
