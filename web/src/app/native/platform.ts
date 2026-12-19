import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'

/** Запущено ли внутри нативной оболочки (iOS/Android). */
export const isNative = (): boolean => Capacitor.isNativePlatform()

/** Платформа: 'ios' | 'android' | 'web'. */
export const platform = (): string => Capacitor.getPlatform()

/**
 * Хранилище токена. В нативе — Capacitor Preferences (Keychain/SharedPreferences),
 * в вебе — localStorage.
 */
export const tokenStore = {
  async get(): Promise<string | null> {
    if (isNative()) {
      const { value } = await Preferences.get({ key: 'zhmi_token' })
      return value
    }
    return typeof localStorage !== 'undefined'
      ? localStorage.getItem('zhmi_token')
      : null
  },
  async set(token: string | null): Promise<void> {
    if (isNative()) {
      if (token) await Preferences.set({ key: 'zhmi_token', value: token })
      else await Preferences.remove({ key: 'zhmi_token' })
      return
    }
    if (typeof localStorage === 'undefined') return
    if (token) localStorage.setItem('zhmi_token', token)
    else localStorage.removeItem('zhmi_token')
  },
}
