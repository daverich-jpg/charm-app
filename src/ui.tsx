import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, BirthdayCakeIcon, Clock01Icon, Delete02Icon, FaceIdIcon, Home03Icon, IdentityCardIcon, SentIcon, SquareLock02Icon, Target02Icon, UserIcon } from '@hugeicons/core-free-icons'
import { META, useApp } from './store'

const STILL = new URLSearchParams(location.search).has('still')
export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const

export type CharmName = 'star' | 'flower' | 'heart' | 'pill' | 'padlock' | 'clearstar' | 'plane' | 'bolt' | 'cake' | 'carabiner'
export const charmSrc = (n: CharmName) => `${import.meta.env.BASE_URL}img/charm-${n}.webp`

/* ---------- Icons (1.5–2px strokes to match Geist weights) ---------- */
export const Icon = {
  chevron: (p: { size?: number; sw?: number }) => <HugeiconsIcon icon={ArrowLeft01Icon} size={p.size ?? 24} strokeWidth={p.sw ?? 2} color="currentColor" />,
  check: (p: { size?: number; w?: number }) => {
    const k = p.size ? p.size / 11 : 1
    return (
      <svg width={11 * k} height={8.5 * k} viewBox="0 0 11 8.5" fill="none" style={{ overflow: 'visible', display: 'block' }} aria-hidden>
        <path d="M0 4.5L4 8.5L11 0" stroke="currentColor" strokeWidth={(p.w ?? 2.4) / k} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  },
  lock: (p: { size?: number; sw?: number }) => <HugeiconsIcon icon={SquareLock02Icon} size={p.size ?? 18} strokeWidth={p.sw ?? 1.8} color="currentColor" />,
  del: () => (
    <svg width="28" height="20" viewBox="0 0 28 20" fill="none"><path d="M9 2h15a2 2 0 012 2v12a2 2 0 01-2 2H9L2 10l7-8z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M13 7l6 6M19 7l-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
  ),
  id: (p: { size?: number; sw?: number }) => <HugeiconsIcon icon={IdentityCardIcon} size={p.size ?? 24} strokeWidth={p.sw ?? 1.8} color="currentColor" />,
  face: (p: { size?: number; sw?: number }) => <HugeiconsIcon icon={FaceIdIcon} size={p.size ?? 24} strokeWidth={p.sw ?? 1.8} color="currentColor" />,
  clock: (p: { size?: number; sw?: number }) => <HugeiconsIcon icon={Clock01Icon} size={p.size ?? 24} strokeWidth={p.sw ?? 1.8} color="currentColor" />,
  bin: (p: { size?: number; sw?: number }) => <HugeiconsIcon icon={Delete02Icon} size={p.size ?? 20} strokeWidth={p.sw ?? 1.8} color="currentColor" />,
  cake: (p: { size?: number; sw?: number }) => <HugeiconsIcon icon={BirthdayCakeIcon} size={p.size ?? 22} strokeWidth={p.sw ?? 1.8} color="currentColor" />,
  home: (p: { size?: number; sw?: number }) => <HugeiconsIcon icon={Home03Icon} size={p.size ?? 24} strokeWidth={p.sw ?? 1.8} color="currentColor" />,
  goals: (p: { size?: number; sw?: number }) => <HugeiconsIcon icon={Target02Icon} size={p.size ?? 24} strokeWidth={p.sw ?? 1.8} color="currentColor" />,
  send: (p: { size?: number; sw?: number }) => <HugeiconsIcon icon={SentIcon} size={p.size ?? 24} strokeWidth={p.sw ?? 1.8} color="currentColor" />,
  me: (p: { size?: number; sw?: number }) => <HugeiconsIcon icon={UserIcon} size={p.size ?? 24} strokeWidth={p.sw ?? 1.8} color="currentColor" />,
  circle: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" /></svg>,
  arrow: () => <span aria-hidden>→</span>,
}

/* ---------- Status bar ---------- */
export function StatusBar() {
  const { framed, nav } = useApp()
  return (
    <div className="statusbar">
      {framed && <span>9:41</span>}
      {framed && (
        <span className="levels" aria-hidden>
          <svg width="19" height="12" viewBox="0 0 19 12" fill="#fff"><rect x="0" y="8" width="3.2" height="4" rx="1" /><rect x="5" y="5.5" width="3.2" height="6.5" rx="1" /><rect x="10" y="3" width="3.2" height="9" rx="1" /><rect x="15" y="0" width="3.2" height="12" rx="1" /></svg>
          <svg width="17" height="12" viewBox="0 0 17 12" fill="#fff"><path d="M8.5 2.6c2.4 0 4.6.9 6.2 2.5l1.2-1.2A10.5 10.5 0 008.5.9 10.5 10.5 0 001.1 3.9l1.2 1.2a8.7 8.7 0 016.2-2.5zm0 3.4c1.5 0 2.8.6 3.8 1.5l1.2-1.2a7 7 0 00-10 0l1.2 1.2c1-.9 2.3-1.5 3.8-1.5zm0 3.4c.6 0 1.1.2 1.5.6L8.5 11.5 7 10c.4-.4.9-.6 1.5-.6z" /></svg>
          <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="24" height="12" rx="3.8" stroke="#fff" opacity=".5" /><rect x="2" y="2" width="21" height="9" rx="2.4" fill="#fff" /><path d="M25.5 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="#fff" opacity=".5" /></svg>
        </span>
      )}
    </div>
  )
}

/* ---------- Persistent header: back, progress, background-check pill ---------- */
export function Header() {
  const { nav, back } = useApp()
  const m = META[nav.id]
  return (
    <div className={`header ${m.header === false ? 'hidden' : ''}`}>
      <button className="back" aria-label="Back" aria-hidden={!m.back} tabIndex={m.back ? 0 : -1} onClick={back}><Icon.chevron /></button>
      <div className="progress" aria-label={`Step ${m.stage ?? 0} of 4`}>
        {[1, 2, 3, 4].map(i => <span key={i} className={(m.stage ?? 0) >= i ? 'on' : ''}><i /></span>)}
      </div>
    </div>
  )
}

/* ---------- Buttons ---------- */
export function Btn({ kind = 'primary', children, loading, ...p }: { kind?: 'primary' | 'secondary'; loading?: boolean; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={`btn ${kind}`} {...p}>{loading ? <span className="spin" /> : children}</button>
}
export const Link = (p: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button className="link" {...p} />

/* ---------- Stagger helper ---------- */
export const St = ({ i = 0, children, className = '', style }: { i?: number; children: ReactNode; className?: string; style?: CSSProperties }) => (
  <div className={`st ${className}`} style={{ ...style, ['--i' as string]: i }}>{children}</div>
)

/* ---------- Headline with inline symbols:  "saving (★) for?"  ---------- */
export type Tok = string | { charm: CharmName; size?: number } | '->' | '\n'
export function Headline({ parts, className = 'title', size = 34 }: { parts: Tok[]; className?: string; size?: number }) {
  const lines: Tok[][] = [[]]
  parts.forEach(p => (p === '\n' ? lines.push([]) : lines[lines.length - 1].push(p)))
  const label = parts.map(p => (typeof p === 'string' ? (p === '->' ? 'to' : p === '\n' ? ' ' : p) : 'charm')).join(' ')
  return (
    <h1 className={className} aria-label={label}>
      {lines.map((l, i) => (
        <span className="inline-row" key={i} aria-hidden>
          {l.map((t, j) =>
            typeof t === 'string' ? (t === '->' ? <span key={j} className="arrow">→</span> : <span key={j}>{t}</span>) : (
              <span className="paren" key={j}>(<SwingImg src={charmSrc(t.charm)} size={t.size ?? Math.round(size * 1.47)} tapOnly />)</span>
            ),
          )}
        </span>
      ))}
    </h1>
  )
}

/* ---------- Charm: a character on a ring. Drag to swing, tap to flick. ---------- */
export function Charm({ name, size, drop = false, idle = false, delay = 0, style, onLanded }: {
  name: CharmName | 'keychain' | 'star-render'; size: number; drop?: boolean; idle?: boolean; delay?: number; style?: CSSProperties; onLanded?: () => void
}) {
  const src = name === 'keychain' ? `${import.meta.env.BASE_URL}img/keychain.webp` : name === 'star-render' ? `${import.meta.env.BASE_URL}img/star-render.webp` : charmSrc(name)
  return <SwingImg src={src} size={size} drop={drop} idle={idle} delay={delay} style={style} onLanded={onLanded} />
}

function SwingImg({ src, size, drop, idle, delay = 0, style, onLanded, tapOnly }: {
  src: string; size: number; drop?: boolean; idle?: boolean; delay?: number; style?: CSSProperties; onLanded?: () => void; tapOnly?: boolean
}) {
  const stillLanded = STILL && drop
  if (STILL) drop = false
  useEffect(() => { if (stillLanded) onLanded?.() }, []) // eslint-disable-line
  const reduce = useReducedMotion()
  const rot = useMotionValue(0)
  const y = useMotionValue(drop && !reduce ? -60 : 0)
  const op = useMotionValue(drop ? 0 : 1)
  const transform = useTransform(() => `translateY(${y.get()}px) rotate(${rot.get()}deg)`)
  const drag = useRef<{ x: number; t: number; last: number; lt: number } | null>(null)

  useEffect(() => {
    if (!drop) return
    const ctrls = [
      animate(op, 1, { duration: 0.2, delay }),
      animate(y, 0, { type: 'spring', duration: 0.5, bounce: 0.2, delay }),
    ]
    let swing: ReturnType<typeof animate> | undefined
    const t = window.setTimeout(() => {
      if (!reduce) swing = animate(rot, 0, { type: 'spring', stiffness: 90, damping: 5, velocity: 110 })
      onLanded?.()
    }, (delay + 0.28) * 1000)
    return () => { ctrls.forEach(c => c.stop()); swing?.stop(); window.clearTimeout(t) }
  }, []) // eslint-disable-line

  // Idle: a slow breath of a sway, like it's hanging off a bag. Off for reduced motion.
  useEffect(() => {
    if (!idle || reduce) return
    const c = animate(rot, [0, 1.8, 0, -1.8, 0], { duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 })
    return () => c.stop()
  }, [idle, reduce]) // eslint-disable-line

  const flick = (v: number) => { if (!reduce) animate(rot, 0, { type: 'spring', stiffness: 110, damping: 5.5, velocity: v }) }

  return (
    <motion.div
      role="img"
      style={{ width: size, height: size, transform, opacity: op, transformOrigin: '50% 3%', touchAction: tapOnly ? 'auto' : 'none', cursor: 'grab', flex: 'none', ...style }}
      onPointerDown={e => {
        if (tapOnly || reduce) return
        ;(e.target as Element).setPointerCapture?.(e.pointerId)
        drag.current = { x: e.clientX, t: performance.now(), last: e.clientX, lt: performance.now() }
      }}
      onPointerMove={e => {
        const d = drag.current; if (!d) return
        const dx = e.clientX - d.x
        rot.set(Math.max(-38, Math.min(38, -dx * 0.35))) // pendulum leans away from the pull
        d.lt = performance.now(); d.last = e.clientX
      }}
      onPointerUp={e => {
        const d = drag.current; drag.current = null
        if (!d) { flick(Math.random() > 0.5 ? 140 : -140); return }
        const moved = Math.abs(e.clientX - d.x)
        if (moved < 4) flick(rot.get() >= 0 ? 160 : -160)
        else animate(rot, 0, { type: 'spring', stiffness: 120, damping: 6 })
      }}
      onPointerCancel={() => { drag.current = null; animate(rot, 0, { type: 'spring', stiffness: 120, damping: 8 }) }}
      onClick={tapOnly ? () => flick(150) : undefined}
    >
      <img src={src} alt="" width={size} height={size} style={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none' }} draggable={false} />
    </motion.div>
  )
}

/* ---------- Numeric entry: on-screen keypad when framed, native keyboard on a phone ---------- */
export function NumberEntry({ value, max, onChange, autoComplete, children }: {
  value: string; max: number; onChange: (v: string) => void; autoComplete?: string; children?: ReactNode
}) {
  const { framed } = useApp()
  const input = useRef<HTMLInputElement>(null)
  // Physical keyboard works in both modes — no animation for keyboard input.
  useEffect(() => {
    if (!framed) return
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      if (/^\d$/.test(e.key) && value.length < max) onChange(value + e.key)
      if (e.key === 'Backspace') onChange(value.slice(0, -1))
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [framed, value, max, onChange])
  useEffect(() => { if (!framed) input.current?.focus() }, [framed])

  if (!framed) {
    return (
      <input ref={input} className="hidden-input" inputMode="numeric" autoComplete={autoComplete} value={value} aria-label="Number entry"
        onChange={e => onChange(e.target.value.replace(/\D/g, '').slice(0, max))} />
    )
  }
  return (
    <>
      {children}
      <div className="keypad" role="group" aria-label="Keypad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k, i) =>
          k === '' ? <span key={i} /> : (
            <button key={i} className={`key ${k === 'del' ? 'ghost' : ''}`} aria-label={k === 'del' ? 'Delete' : k}
              onClick={() => (k === 'del' ? onChange(value.slice(0, -1)) : value.length < max && onChange(value + k))}>
              {k === 'del' ? <span style={{ display: 'grid', placeItems: 'center' }}><Icon.del /></span> : k}
            </button>
          ),
        )}
      </div>
    </>
  )
}

/* ---------- Toast ---------- */
export function Toast() {
  const { toastMsg } = useApp()
  return (
    <div className="toast-wrap" aria-live="polite">
      <AnimatePresence>
        {toastMsg && (
          <motion.div key={toastMsg.key} className="toast" initial={{ opacity: 0, transform: 'translateY(10px) scale(0.97)' }} animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }} exit={{ opacity: 0, transform: 'translateY(6px) scale(0.98)', transition: { duration: 0.15 } }} transition={{ duration: 0.24, ease: EASE_OUT }}>
            {toastMsg.icon && <img src={toastMsg.icon} alt="" width={26} height={26} />}
            {toastMsg.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- Bottom sheet: drag or flick down to dismiss ---------- */
export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="sheet-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={onClose} />
          <motion.div className="sheet" role="dialog" aria-modal
            initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%', transition: { duration: 0.24, ease: EASE_OUT } }} transition={{ duration: 0.42, ease: EASE_DRAWER }}
            drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.06, bottom: 0.9 }}
            onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 500) onClose() }}>
            <div className="grab" />
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

/* ---------- Count-up number for money moments ---------- */
export function CountUp({ to, prefix = '£', decimals = 0, duration = 0.6 }: { to: number; prefix?: string; decimals?: number; duration?: number }) {
  const [v, setV] = useState(to)
  const prev = useRef(to)
  useEffect(() => {
    const c = animate(prev.current, to, { duration, ease: EASE_OUT, onUpdate: n => setV(n) })
    prev.current = to
    return () => c.stop()
  }, [to, duration])
  return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{prefix}{v.toFixed(decimals)}</span>
}
