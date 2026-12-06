import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRef, type ComponentType } from 'react'
import { META, ORDER, useApp, type ScreenId } from './store'
import { Btn, EASE_OUT, Header, Sheet, StatusBar, Toast } from './ui'
import { Checking, Code, IntentScreen, Name, Phone, Scan, Selfie, Welcome, Why } from './screens/A'
import { FaceId, Goal, Home, Move, NotYet, Passcode, Review, Unlocked, Unreadable } from './screens/B'

const SCREENS: Record<ScreenId, ComponentType> = {
  welcome: Welcome, intent: IntentScreen, phone: Phone, code: Code, name: Name, why: Why, scan: Scan, selfie: Selfie,
  checking: Checking, faceid: FaceId, goal: Goal, move: Move, unlocked: Unlocked, home: Home, unreadable: Unreadable,
  notyet: NotYet, passcode: Passcode, review: Review,
}

export default function App() {
  const { framed } = useApp()
  return (
    <div className="stage">
      <div className={`device ${framed ? '' : 'mobile'}`}>
        <PhoneShell />
      </div>
      {framed && <DevPanel />}
    </div>
  )
}

function PhoneShell() {
  const { nav, back, s, set, go, framed } = useApp()
  const reduce = useReducedMotion()
  const Screen = SCREENS[nav.id]
  const edge = useRef<{ x: number; y: number; t: number } | null>(null)
  const d = reduce ? 0 : 28

  return (
    <div className={`app ${framed ? '' : 'mobile'}`}>
      <StatusBar />
      <Header />
      <div
        className="viewport"
        // iOS convention: swipe from the left edge to go back (distance or a quick flick).
        onPointerDown={e => {
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
          if (META[nav.id].back && e.clientX - r.left < 24) edge.current = { x: e.clientX, y: e.clientY, t: performance.now() }
        }}
        onPointerUp={e => {
          const st = edge.current; edge.current = null
          if (!st) return
          const dx = e.clientX - st.x, dy = Math.abs(e.clientY - st.y), v = dx / (performance.now() - st.t)
          if (dx > dy && (dx > 90 || v > 0.5)) back()
        }}
      >
        <AnimatePresence initial={false} custom={nav.dir} mode="popLayout">
          <motion.div
            key={nav.id + (nav.dir > 0 ? '' : '')}
            custom={nav.dir}
            style={{ position: 'absolute', inset: 0 }}
            variants={{
              enter: (dir: number) => ({ opacity: 0, transform: `translateX(${dir * d}px)` }),
              center: { opacity: 1, transform: 'translateX(0px)', transition: { duration: 0.3, ease: EASE_OUT } },
              exit: (dir: number) => ({ opacity: 0, transform: `translateX(${-dir * d * 0.6}px)`, transition: { duration: 0.16, ease: EASE_OUT } }),
            }}
            initial="enter" animate="center" exit="exit"
          >
            <Screen />
          </motion.div>
        </AnimatePresence>
      </div>
      <Toast />
      {/* If the background check needs a person, tell them wherever they are. */}
      <Sheet open={s.check === 'review' && nav.id !== 'review'} onClose={() => set({ check: 'idle' })}>
        <h2 className="title" style={{ fontSize: 26 }}>We need a closer look at your ID</h2>
        <p className="sub" style={{ margin: '10px 0 20px' }}>Nothing's wrong with you. A person on our team will check it, usually within a few hours.</p>
        <Btn onClick={() => { set({ check: 'idle' }); go('review') }}>See what happens next</Btn>
      </Sheet>
      {framed && <div className={`home-ind ${nav.id === 'welcome' ? 'dark' : ''}`} />}
    </div>
  )
}

function DevPanel() {
  const { nav, go, reset, s, set } = useApp()
  return (
    <aside className="devpanel" aria-label="Prototype controls">
      <h4>Charm onboarding</h4>
      {ORDER.map(id => (
        <button key={id} className={nav.id === id ? 'on' : ''} onClick={() => go(id)}>{META[id].label}</button>
      ))}
      <div className="sep" />
      <label><input type="checkbox" checked={s.failPayment} onChange={e => set({ failPayment: e.target.checked })} /> First payment fails</label>
      <label><input type="checkbox" checked={s.needsReview} onChange={e => set({ needsReview: e.target.checked })} /> ID needs a person</label>
      <div className="sep" />
      <button onClick={reset}>↺ Restart</button>
      <p style={{ padding: '10px 10px 0', lineHeight: 1.45, color: '#777' }}>Code: 482193 (or tap the Messages bar). Drag or tap any charm.</p>
    </aside>
  )
}
