import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

export type ScreenId =
  | 'welcome' | 'intent' | 'phone' | 'code' | 'name' | 'why' | 'scan' | 'selfie' | 'checking'
  | 'faceid' | 'goal' | 'move' | 'unlocked' | 'home' | 'unreadable' | 'notyet' | 'passcode' | 'review'

export type Intent = 'want' | 'payday' | 'friends' | 'bills'
export type Check = 'idle' | 'checking' | 'verified' | 'review'

/** Per-screen chrome: which progress stage, whether there's a back button, the check pill. */
export const META: Record<ScreenId, { stage?: number; back?: boolean; header?: boolean; label: string }> = {
  welcome: { header: false, label: '01 Welcome' },
  intent: { stage: 1, back: true, label: "02 What it's for" },
  phone: { stage: 1, back: true, label: '03 Phone number' },
  code: { stage: 1, back: true, label: '04 Code' },
  name: { stage: 1, back: true, label: '05 Name & birthday' },
  why: { stage: 2, back: true, label: '06 Why we need your ID' },
  scan: { stage: 2, back: true, label: '07 ID scan' },
  selfie: { stage: 2, back: true, label: '08 Selfie video' },
  checking: { stage: 2, back: true, label: '09 Checking' },
  faceid: { stage: 3, back: true, label: '10 Face ID' },
  goal: { stage: 4, back: true, label: '11 Your goal' },
  move: { stage: 4, back: true, label: '12 First move' },
  unlocked: { header: false, label: '13 Charm unlocked' },
  home: { header: false, label: '14 Home' },
  unreadable: { stage: 2, back: true, label: '15 ID unreadable' },
  notyet: { header: false, label: '16 Not yet' },
  passcode: { stage: 3, back: true, label: '17 Passcode' },
  review: { stage: 2, back: true, label: '18 Checking by hand' },
}

export const ORDER: ScreenId[] = ['welcome', 'intent', 'phone', 'code', 'name', 'why', 'scan', 'selfie', 'checking', 'faceid', 'goal', 'move', 'unlocked', 'home', 'unreadable', 'notyet', 'passcode', 'review']

export const GOAL_DEFAULTS: Record<Intent, string> = {
  want: 'Summer trip', payday: 'Payday buffer', friends: 'Group pot', bills: 'Bills pot',
}

type State = {
  intent: Intent
  goalName: string
  phone: string
  name: string
  dob: string // DDMMYYYY digits
  target: number
  by: 'jun' | 'may' | 'custom'
  amount: number
  check: Check
  scanFails: number
  paid: 'none' | 'pending' | 'ok' | 'failed'
  charms: number
  notify: 'ask' | 'on' | 'off'
  // demo switches
  failPayment: boolean
  needsReview: boolean
}

const initial: State = {
  intent: 'want', goalName: 'Summer trip', phone: '', name: '', dob: '', target: 500, by: 'jun', amount: 5,
  check: 'idle', scanFails: 0, paid: 'none', charms: 0, notify: 'ask', failPayment: false, needsReview: false,
}

type Nav = { id: ScreenId; dir: 1 | -1 }
type Ctx = {
  s: State
  set: (p: Partial<State>) => void
  nav: Nav
  go: (id: ScreenId) => void
  back: () => void
  reset: () => void
  toast: (msg: string, icon?: string) => void
  toastMsg: { msg: string; icon?: string; key: number } | null
  framed: boolean
}

const C = createContext<Ctx>(null as unknown as Ctx)
export const useApp = () => useContext(C)

export function AppProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial)
  const [stack, setStack] = useState<ScreenId[]>(() => {
    const q = new URLSearchParams(location.search).get('s') as ScreenId | null
    return q && q in META ? ['welcome', q] : ['welcome']
  })
  const [dir, setDir] = useState<1 | -1>(1)
  const [toastMsg, setToast] = useState<Ctx['toastMsg']>(null)
  const timer = useRef<number | undefined>(undefined)
  const BARE = new URLSearchParams(location.search).has('bare')
  const [framed, setFramed] = useState(() => BARE || !window.matchMedia('(max-width: 520px)').matches)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 520px)')
    const on = () => setFramed(BARE || !mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const set = useCallback((p: Partial<State>) => setS(prev => ({ ...prev, ...p })), [])
  const go = useCallback((id: ScreenId) => { setDir(1); setStack(st => [...st, id]) }, [])
  const back = useCallback(() => { setDir(-1); setStack(st => (st.length > 1 ? st.slice(0, -1) : st)) }, [])
  const reset = useCallback(() => { setDir(-1); setStack(['welcome']); setS(prev => ({ ...initial, failPayment: prev.failPayment, needsReview: prev.needsReview })) }, [])
  const toast = useCallback((msg: string, icon?: string) => {
    window.clearTimeout(timer.current)
    setToast({ msg, icon, key: Date.now() })
    timer.current = window.setTimeout(() => setToast(null), 2400)
  }, [])

  // The ID check runs in the background from screen 09 onwards (no waiting screen).
  useEffect(() => {
    if (s.check !== 'checking') return
    const t = window.setTimeout(() => set({ check: s.needsReview ? 'review' : 'verified' }), 5200)
    return () => window.clearTimeout(t)
  }, [s.check, s.needsReview, set])

  const nav = { id: stack[stack.length - 1], dir }
  const value = useMemo(() => ({ s, set, nav, go, back, reset, toast, toastMsg, framed }), [s, set, nav.id, nav.dir, go, back, reset, toast, toastMsg, framed]) // eslint-disable-line
  return <C.Provider value={value}>{children}</C.Provider>
}

export function jumpTo(setStackFn: (id: ScreenId) => void, id: ScreenId) { setStackFn(id) }

/* ---------- helpers ---------- */
export const money = (n: number) => `£${n % 1 === 0 ? n : n.toFixed(2)}`
export const money2 = (n: number) => `£${n.toFixed(2)}`
export function dobDate(d: string) {
  if (d.length !== 8) return null
  const day = +d.slice(0, 2), m = +d.slice(2, 4), y = +d.slice(4)
  const dt = new Date(y, m - 1, day)
  if (dt.getDate() !== day || dt.getMonth() !== m - 1 || y < 1900) return null
  return dt
}
export function ageOn(dob: Date, on = new Date()) {
  let a = on.getFullYear() - dob.getFullYear()
  const md = on.getMonth() - dob.getMonth()
  if (md < 0 || (md === 0 && on.getDate() < dob.getDate())) a--
  return a
}
export const fmtDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
export function targetDate(by: State['by']) {
  const now = new Date()
  const y = now.getMonth() > 5 ? now.getFullYear() + 1 : now.getFullYear()
  return by === 'may' ? new Date(y, 4, 31) : new Date(y, 5, 30)
}
export function weekly(target: number, saved: number, by: State['by']) {
  const weeks = Math.max(1, Math.round((targetDate(by).getTime() - Date.now()) / (7 * 864e5)))
  return Math.ceil((target - saved) / weeks)
}
