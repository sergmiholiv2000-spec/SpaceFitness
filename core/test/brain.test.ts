import { describe, it, expect } from 'vitest'
import { createBrain } from '../src/brain.js'
import { react } from '../src/reactions.js'

/** Часы, которые мы двигаем вручную (полдень — не ночь). */
function fixedClock() {
  let t = new Date('2026-06-15T12:00:00').getTime()
  return {
    now: () => t,
    advance: (ms: number) => {
      t += ms
    },
  }
}

describe('реакции', () => {
  it('возвращает позу и реплику по событию и тону', () => {
    const r = react('personal_record', 'sergeant')
    expect(r.pose).toBe('record')
    expect(r.line).toContain('РЕКОРД')
  })

  it('падает на greeting при неизвестном событии', () => {
    // @ts-expect-error — проверяем устойчивость
    const r = react('nope', 'friendly')
    expect(r.pose).toBe('greet')
  })
})

describe('мозг Толика', () => {
  it('детерминирован при фиксированном seed и часах', () => {
    const c1 = fixedClock()
    const c2 = fixedClock()
    const a = createBrain({ seed: 42, clock: c1.now })
    const b = createBrain({ seed: 42, clock: c2.now })
    for (let i = 0; i < 20; i++) {
      c1.advance(30_000)
      c2.advance(30_000)
      const ia = a.tick()
      const ib = b.tick()
      expect(JSON.stringify(ia)).toBe(JSON.stringify(ib))
    }
  })

  it('реагирует на личный рекорд празднованием', () => {
    const c = fixedClock()
    const brain = createBrain({ seed: 1, clock: c.now })
    const i = brain.dispatch({ type: 'personal_record' })
    expect(i.state).toBe('celebrating')
    expect(i.pose).toBe('record')
    expect(i.fx).toContain('confetti')
    expect(brain.snapshot().memory.lastRecordAt).not.toBeNull()
  })

  it('возвращается в idle после реакции по тику', () => {
    const c = fixedClock()
    const brain = createBrain({ seed: 1, clock: c.now })
    brain.dispatch({ type: 'session_completed' })
    c.advance(10_000) // больше REACT_MS
    const i = brain.tick()
    expect(i?.state).toBe('idle')
  })

  it('уходит в сон после долгого бездействия', () => {
    const c = fixedClock()
    const brain = createBrain({ seed: 1, clock: c.now })
    let sawSleep = false
    for (let i = 0; i < 60; i++) {
      c.advance(30_000)
      const intent = brain.tick()
      if (intent?.state === 'sleeping') {
        sawSleep = true
        break
      }
    }
    expect(sawSleep).toBe(true)
  })

  it('просыпается по событию wake и восстанавливает энергию', () => {
    const c = fixedClock()
    const brain = createBrain({ seed: 1, clock: c.now })
    for (let i = 0; i < 60; i++) {
      c.advance(30_000)
      brain.tick()
    }
    expect(brain.snapshot().state).toBe('sleeping')
    const before = brain.snapshot().needs.energy
    const i = brain.dispatch({ type: 'wake' })
    expect(i.state).toBe('idle')
    expect(brain.snapshot().needs.energy).toBeGreaterThan(before)
  })

  it('недоволен при серии пропусков и высокой заботе', () => {
    const c = fixedClock()
    const brain = createBrain({ seed: 1, clock: c.now })
    brain.dispatch({ type: 'session_skipped' })
    brain.dispatch({ type: 'session_skipped' })
    brain.dispatch({ type: 'coach_silent_3d' })
    let sawSulk = false
    for (let i = 0; i < 30; i++) {
      c.advance(30_000)
      const intent = brain.tick()
      if (intent?.state === 'sulking') {
        sawSulk = true
        break
      }
    }
    expect(sawSulk).toBe(true)
  })

  it('сохраняет и восстанавливает снимок', () => {
    const c = fixedClock()
    const brain = createBrain({ seed: 1, clock: c.now })
    brain.dispatch({ type: 'personal_record' })
    const snap = brain.snapshot()
    const brain2 = createBrain({ seed: 1, clock: c.now })
    brain2.restore(snap)
    expect(brain2.snapshot().memory.lastRecordAt).toBe(snap.memory.lastRecordAt)
    expect(brain2.snapshot().needs).toEqual(snap.needs)
  })

  it('оповещает подписчиков о намерениях', () => {
    const c = fixedClock()
    const brain = createBrain({ seed: 1, clock: c.now })
    const seen: string[] = []
    const off = brain.subscribe((i) => seen.push(i.trigger ?? '?'))
    brain.dispatch({ type: 'greeting' })
    off()
    brain.dispatch({ type: 'greeting' })
    expect(seen).toEqual(['greeting'])
  })
})
