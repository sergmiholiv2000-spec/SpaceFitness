/**
 * Клиент к serverless API «ЖМИ» (Yandex Cloud API Gateway).
 * Базовый URL задаётся через VITE_API_URL (см. .env.example).
 *
 * Токен хранится через tokenStore: в вебе — localStorage, в нативе — Preferences.
 */

import { tokenStore } from '../app/native/platform'

const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''

let token: string | null = null

/** Загрузить токен из хранилища при старте (вызывается из AuthContext). */
export async function loadToken(): Promise<string | null> {
  token = await tokenStore.get()
  return token
}

export async function setToken(t: string | null): Promise<void> {
  token = t
  await tokenStore.set(t)
}

export function getToken(): string | null {
  return token
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? `HTTP ${res.status}`)
  }
  return data as T
}

export type Role = 'coach' | 'client'

export const api = {
  auth: (phone: string, role: Role, name?: string) =>
    request<{ token: string; user: { id: string; role: Role; name: string } }>(
      'POST',
      '/auth',
      { phone, role, name },
    ),

  sessions: (from?: string, to?: string) => {
    const q = new URLSearchParams()
    if (from) q.set('from', from)
    if (to) q.set('to', to)
    const qs = q.toString()
    return request<{ sessions: Session[] }>('GET', `/sessions${qs ? `?${qs}` : ''}`)
  },
  createSession: (input: {
    clientId: string
    title: string
    scheduledAt: string
    durationMin?: number
  }) => request<{ id: string }>('POST', '/sessions', input),
  updateSession: (id: string, status: 'planned' | 'completed' | 'skipped') =>
    request<{ id: string; status: string; reaction: unknown }>('PATCH', '/sessions', {
      id,
      status,
    }),

  messages: (peerId: string, since?: string) => {
    const q = new URLSearchParams({ peerId })
    if (since) q.set('since', since)
    return request<{ messages: Message[] }>('GET', `/messages?${q.toString()}`)
  },
  sendMessage: (peerId: string, text: string) =>
    request<{ id: string }>('POST', '/messages', { peerId, text }),

  clients: () => request<{ clients: Client[] }>('GET', '/clients'),
  addClient: (phone: string, name?: string) =>
    request<{ clientId: string }>('POST', '/clients', { phone, name }),

  reactions: () => request<{ reactions: unknown }>('GET', '/reactions'),
  resolveReaction: (event: string, mood?: string) =>
    request<{ pose: string; title: string; line: string }>('POST', '/reactions', {
      event,
      mood,
    }),
}

export type Session = {
  id: string
  client_id: string
  coach_id: string
  title: string
  scheduled_at: string
  status: 'planned' | 'completed' | 'skipped'
  duration_min: number
}

export type Message = {
  id: string
  sender_id: string
  text: string
  created_at: string
}

export type Client = {
  client_id: string
  name: string
  phone: string
  mood: string
}
