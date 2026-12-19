import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  createBrain,
  type BrainEvent,
  type BrainSnapshot,
  type CatIntent,
  type EventType,
  type Mood,
} from '@zhmi/core'

type TolikState = {
  /** Текущее намерение (что показывать прямо сейчас). */
  intent: CatIntent
  /** Отправить событие Толику. */
  dispatch: (e: BrainEvent) => void
  /** Быстрый хелпер для событий приложения. */
  fire: (event: EventType) => void
  /** Тон общения (настройка). */
  tone: Mood
  setTone: (m: Mood) => void
}

const TolikContext = createContext<TolikState | null>(null)

const SNAP_KEY = 'zhmi_tolik_snapshot'
/** Период планового тика мозга. */
const TICK_MS = 30_000

const FALLBACK: CatIntent = {
  state: 'idle',
  mood: 'chill',
  pose: 'motivation',
}

function loadSnapshot(): Partial<BrainSnapshot> | null {
  try {
    const raw = localStorage.getItem(SNAP_KEY)
    return raw ? (JSON.parse(raw) as Partial<BrainSnapshot>) : null
  } catch {
    return null
  }
}

export function TolikProvider({
  children,
  tone = 'friendly',
}: {
  children: ReactNode
  tone?: Mood
}) {
  const brainRef = useRef(createBrain({ tone }))
  const [intent, setIntent] = useState<CatIntent>(FALLBACK)
  const [toneState, setToneState] = useState<Mood>(tone)

  // Подписываемся на намерения мозга и восстанавливаем память.
  useEffect(() => {
    const snap = loadSnapshot()
    if (snap) brainRef.current.restore(snap)
    const off = brainRef.current.subscribe((i) => setIntent(i))
    // Приветствие при входе.
    brainRef.current.dispatch({ type: 'enter_app' })

    const timer = setInterval(() => {
      const i = brainRef.current.tick()
      if (i) setIntent(i)
      // Периодически сохраняем память.
      try {
        localStorage.setItem(SNAP_KEY, JSON.stringify(brainRef.current.snapshot()))
      } catch {
        /* ignore */
      }
    }, TICK_MS)

    return () => {
      off()
      clearInterval(timer)
    }
  }, [])

  const dispatch = useCallback((e: BrainEvent) => {
    brainRef.current.dispatch(e)
  }, [])

  const fire = useCallback((event: EventType) => {
    brainRef.current.dispatch({ type: event })
  }, [])

  const setTone = useCallback((m: Mood) => {
    setToneState(m)
    // Пересоздаём мозг с новым тоном, сохраняя память.
    const snap = brainRef.current.snapshot()
    brainRef.current = createBrain({ tone: m })
    brainRef.current.restore(snap)
  }, [])

  const value = useMemo<TolikState>(
    () => ({ intent, dispatch, fire, tone: toneState, setTone }),
    [intent, dispatch, fire, toneState, setTone],
  )

  return <TolikContext.Provider value={value}>{children}</TolikContext.Provider>
}

export function useTolik(): TolikState {
  const ctx = useContext(TolikContext)
  if (!ctx) throw new Error('useTolik должен вызываться внутри TolikProvider')
  return ctx
}
