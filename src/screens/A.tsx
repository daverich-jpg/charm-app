import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ageOn, dobDate, GOAL_DEFAULTS, useApp, type Intent } from '../store'
import { Btn, Charm, charmSrc, EASE_OUT, Headline, Icon, Link, NumberEntry, Sheet, St, type CharmName } from '../ui'

/* 01 ─ Welcome */
export function Welcome() {
  const { go, toast } = useApp()
  return (
    <div className="screen flush" style={{ alignItems: 'center' }}>
      <div style={{ position: 'relative', width: '100%', height: 470, display: 'flex', justifyContent: 'center' }}>
        <motion.img src={`${import.meta.env.BASE_URL}img/wordmark.svg`} alt="charm" style={{ position: 'absolute', top: 36, width: '108%', maxWidth: 400 }}
          initial={{ opacity: 0, transform: 'translateY(12px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ duration: 0.4, ease: EASE_OUT }} />
        <div style={{ position: 'absolute', top: 58 }}>
          <Charm name="keychain" size={330} drop delay={0.15} idle style={{ width: 252, height: 364 }} />
        </div>
      </div>
      <div className="main center" style={{ gap: 12, marginTop: 8 }}>
        <St i={4}><p className="serif" style={{ fontSize: 40, lineHeight: 1.05 }}>Make your own luck.</p></St>
        <St i={5}>
          <p className="sub" style={{ fontSize: 16, color: 'rgba(255,255,255,.6)' }}>Save up for the stuff you actually want.</p>
          <p className="sub inline-row" style={{ fontSize: 16, color: 'rgba(255,255,255,.6)', justifyContent: 'center' }}>
            Hit a goal → earn a charm <span className="paren">(<img src={charmSrc('star')} width={24} height={24} alt="" style={{ margin: '-4px -1px' }} />)</span>
          </p>
        </St>
      </div>
      <div className="cta" style={{ width: '100%' }}>
        <St i={6}><Btn onClick={() => go('intent')}>Get started</Btn></St>
        <St i={7}><Link onClick={() => toast('Log in isn’t part of this prototype')} style={{ color: 'rgba(255,255,255,.7)', fontWeight: 500 }}>I already have an account</Link></St>
      </div>
    </div>
  )
}

/* 02 ─ What it's for */
const OPTIONS: { id: Intent; t: string; d: string; charm: CharmName }[] = [
  { id: 'want', t: 'Something I want', d: 'A trip, a festival, new trainers', charm: 'flower' },
  { id: 'payday', t: 'Making payday last', d: "Know what's safe to spend", charm: 'bolt' },
  { id: 'friends', t: 'Stuff with friends', d: 'Split bills, save up together', charm: 'heart' },
  { id: 'bills', t: 'Staying on top of bills', d: 'Never get caught out', charm: 'pill' },
]
export function IntentScreen() {
  const { s, set, go } = useApp()
  return (
    <div className="screen">
      <div className="main">
        <div className="textblock">
          <St i={0}><Headline parts={['What are you', '\n', 'saving', { charm: 'star' }, 'for?']} /></St>
          <St i={1}><p className="sub">Pick one to start. You can add more later.</p></St>
        </div>
        <div className="content" role="radiogroup">
          {OPTIONS.map((o, i) => {
            const on = s.intent === o.id
            return (
              <St i={2 + i} key={o.id}>
                <div className={`card opt ${on ? 'on' : ''}`} role="radio" aria-checked={on} tabIndex={0}
                  onClick={() => set({ intent: o.id, goalName: o.id === s.intent ? s.goalName : GOAL_DEFAULTS[o.id] })}
                  onKeyDown={e => e.key === 'Enter' && set({ intent: o.id, goalName: GOAL_DEFAULTS[o.id] })}>
                  <div className="row">
                    <img src={charmSrc(o.charm)} width={46} height={46} alt="" style={{ margin: '-6px -2px' }} />
                    <div><div className="t">{o.t}</div><div className="d">{o.d}</div></div>
                    <span className="radio"><Icon.check /></span>
                  </div>
                  <div className={`expand ${on ? 'open' : ''}`}>
                    <div>
                      <div className="box" style={{ marginTop: 14, height: 48, borderRadius: 12, background: 'var(--black)', borderColor: 'transparent', fontSize: 16 }} onClick={e => e.stopPropagation()}>
                        <input value={s.goalName} aria-label="Name your goal" onChange={e => set({ goalName: e.target.value })} style={{ fontSize: 16 }} />
                      </div>
                    </div>
                  </div>
                </div>
              </St>
            )
          })}
        </div>
      </div>
      <div className="cta"><Btn disabled={!s.goalName.trim()} onClick={() => go('phone')}>That's the one</Btn></div>
    </div>
  )
}

/* 03 ─ Phone number */
export function Phone() {
  const { s, set, go } = useApp()
  const [sending, setSending] = useState(false)
  const pretty = s.phone.replace(/^(\d{4})(\d{0,6}).*/, (_, a, b) => (b ? `${a} ${b}` : a))
  const valid = s.phone.length === 10
  const send = () => { setSending(true); window.setTimeout(() => go('code'), 650) }
  return (
    <div className="screen">
      <div className="main">
        <div className="textblock">
          <St i={0}><h1 className="title">What's your<br />number?</h1></St>
          <St i={1}><p className="sub">We'll text you a code to check it's you. We'll never ask you to send it back.</p></St>
        </div>
        <St i={2} className="content">
          <div style={{ display: 'flex', gap: 12 }}>
            <div className="field" style={{ width: 88 }}><span className="label">&nbsp;</span><div className="box" style={{ justifyContent: 'center' }}>+44</div></div>
            <div className="field" style={{ flex: 1 }}><span className="label">Mobile</span>
              <div className="box focus">{pretty || <span style={{ color: '#5e5e5e' }}>7700 900123</span>}<span className="caret" /></div>
            </div>
          </div>
          <Btn disabled={!valid} loading={sending} onClick={send} style={{ marginTop: 12 }}>Text me the code</Btn>
        </St>
      </div>
      <NumberEntry value={s.phone} max={10} autoComplete="tel-national" onChange={v => set({ phone: v })} />
    </div>
  )
}

/* 04 ─ Code */
const CODE = '482193'
export function Code() {
  const { s, go, back } = useApp()
  const [code, setCode] = useState('')
  const [err, setErr] = useState(false)
  const [shake, setShake] = useState(0)
  const [left, setLeft] = useState(24)
  const [ok, setOk] = useState(false)
  useEffect(() => { if (left <= 0) return; const t = window.setTimeout(() => setLeft(l => l - 1), 1000); return () => window.clearTimeout(t) }, [left])
  useEffect(() => {
    if (code.length < 6) { setErr(false); return }
    if (code === CODE) { setOk(true); const t = window.setTimeout(() => go('name'), 420); return () => window.clearTimeout(t) }
    setErr(true); setShake(n => n + 1)
    const t = window.setTimeout(() => setCode(''), 700)
    return () => window.clearTimeout(t)
  }, [code, go])
  const num = `+44 ${s.phone.slice(0, 4) || '7700'} ${s.phone.slice(4) || '900123'}`
  return (
    <div className="screen">
      <div className="main">
        <div className="textblock">
          <St i={0}><h1 className="title">Enter the code</h1></St>
          <St i={1}><p className="sub">Sent to {num} · <button onClick={back} style={{ fontWeight: 500, color: '#fff' }}>Change</button></p></St>
        </div>
        <St i={2} className="content">
          <div key={shake} className={`code ${err ? 'shake' : ''}`} aria-label={`Code, ${code.length} of 6 digits`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={`${i === code.length && !ok ? 'focus' : ''} ${err ? 'err' : ''}`} style={ok ? { borderColor: 'var(--yellow)' } : undefined}>
                {code[i] ? <b>{code[i]}</b> : i === code.length && !ok ? <span className="caret" style={{ height: 28 }} /> : null}
              </div>
            ))}
          </div>
          <p className={`hint ${err ? 'err' : ''}`} role="status">
            {err ? "That code doesn't match. Try again." : ok ? 'Got it.' : left > 0 ? `No text? Resend in 0:${String(left).padStart(2, '0')}` : <button onClick={() => setLeft(24)} style={{ fontWeight: 600, color: '#fff' }}>Resend code</button>}
          </p>
        </St>
      </div>
      <NumberEntry value={code} max={6} autoComplete="one-time-code" onChange={v => !ok && setCode(v)}>
        <div className="autofill">
          <button onClick={() => setCode(CODE)} aria-label={`Fill code ${CODE} from Messages`}><small>From Messages</small><b>{CODE}</b></button>
        </div>
      </NumberEntry>
    </div>
  )
}

/* 05 ─ Name & birthday */
export function Name() {
  const { s, set, go } = useApp()
  const dd = useRef<HTMLInputElement>(null), mm = useRef<HTMLInputElement>(null), yy = useRef<HTMLInputElement>(null)
  const [parts, setParts] = useState<string[]>(() => (s.dob.length === 8 ? [s.dob.slice(0, 2), s.dob.slice(2, 4), s.dob.slice(4)] : ['', '', '']))
  const full = parts[0].length === 2 && parts[1].length === 2 && parts[2].length === 4
  const date = full ? dobDate(parts.join('')) : null
  const badDate = full && !date
  const setPart = (i: number, v: string) => {
    const p = [...parts]; p[i] = v.replace(/\D/g, '').slice(0, i === 2 ? 4 : 2); setParts(p)
    set({ dob: p[0].length === 2 && p[1].length === 2 && p[2].length === 4 ? p.join('') : '' })
    if (i === 0 && p[0].length === 2) mm.current?.focus()
    if (i === 1 && p[1].length === 2) yy.current?.focus()
  }
  const cont = () => { if (!date) return; go(ageOn(date) < 18 ? 'notyet' : 'why') }
  const seg = { textAlign: 'center' as const, width: 'auto' }
  return (
    <div className="screen">
      <div className="main">
        <div className="textblock">
          <St i={0}><h1 className="title">What should we<br />call you?</h1></St>
          <St i={1}><p className="sub">First name's fine. Your full name comes off your ID later.</p></St>
        </div>
        <div className="content">
          <St i={2} className="field"><label className="label" htmlFor="nm">Name</label>
            <div className="box"><input id="nm" value={s.name} placeholder="Tobi" autoComplete="given-name" onChange={e => set({ name: e.target.value })} /></div>
          </St>
          <St i={3} className="field"><span className="label">Date of birth</span>
            <div className="box" style={{ gap: 6 }}>
              <input ref={dd} style={{ ...seg, width: 30 }} inputMode="numeric" placeholder="DD" aria-label="Day" value={parts[0]} onChange={e => setPart(0, e.target.value)} />
              <span style={{ color: '#5e5e5e' }}>/</span>
              <input ref={mm} style={{ ...seg, width: 34 }} inputMode="numeric" placeholder="MM" aria-label="Month" value={parts[1]} onChange={e => setPart(1, e.target.value)}
                onKeyDown={e => e.key === 'Backspace' && !parts[1] && dd.current?.focus()} />
              <span style={{ color: '#5e5e5e' }}>/</span>
              <input ref={yy} style={{ ...seg, width: 56 }} inputMode="numeric" placeholder="YYYY" aria-label="Year" value={parts[2]} onChange={e => setPart(2, e.target.value)}
                onKeyDown={e => e.key === 'Backspace' && !parts[2] && mm.current?.focus()} />
            </div>
          </St>
          <St i={4}><p className={`hint ${badDate ? 'err' : ''}`}>{badDate ? "That date doesn't exist. Check the day and month." : 'You need to be 18 or over to use Charm.'}</p></St>
        </div>
      </div>
      <div className="cta"><Btn disabled={!s.name.trim() || !date} onClick={cont}>Continue</Btn></div>
    </div>
  )
}

/* 06 ─ Why we need your ID */
export function Why() {
  const { go } = useApp()
  const [sheet, setSheet] = useState(false)
  const rows = [
    { t: 'A photo of your ID', d: 'Passport, driving licence or ID card', bg: 'var(--yellow)', icon: <Icon.id /> },
    { t: 'A 5-second selfie video', d: "Proves it's really you", bg: 'var(--sky)', icon: <Icon.face /> },
    { t: 'No waiting around', d: 'We check while you set up your goal.', bg: 'var(--lime)', icon: <Icon.clock /> },
  ]
  return (
    <div className="screen">
      <div className="main">
        <div className="textblock">
          <St i={0}><h1 className="title">Quick ID check</h1></St>
          <St i={1}><p className="sub">The boring-but-legal bit every money app has to do. About 2 minutes.</p></St>
        </div>
        <div className="content">
          {rows.map((r, i) => (
            <St i={2 + i} key={r.t}><div className="card row-card"><span className="tile" style={{ background: r.bg }}>{r.icon}</span>
              <div><div style={{ fontWeight: 600, fontSize: 16 }}>{r.t}</div><div className="small">{r.d}</div></div></div></St>
          ))}
          <St i={5}><p className="note"><span style={{ flex: 'none', marginTop: 1 }}><Icon.lock /></span>Your ID and selfie are only used to confirm it's you. Never shared, never sold.</p></St>
        </div>
      </div>
      <div className="cta">
        <Btn onClick={() => go('scan')}>Scan my ID</Btn>
        <Link onClick={() => setSheet(true)}>Which IDs work?</Link>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)}>
        <h2 className="title" style={{ fontSize: 26, marginBottom: 14 }}>IDs that work</h2>
        {['UK or international passport', 'UK photo driving licence (full or provisional)', 'EU national ID card', 'UK biometric residence permit'].map(t => (
          <div key={t} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 0', borderTop: '1px solid var(--line)', fontSize: 16 }}>
            <span className="tick" style={{ width: 24, height: 24 }}><Icon.check size={12} /></span>{t}
          </div>
        ))}
        <p className="small" style={{ marginTop: 10 }}>It needs to be in date and show your face clearly.</p>
        <div style={{ marginTop: 18 }}><Btn onClick={() => setSheet(false)}>Got it</Btn></div>
      </Sheet>
    </div>
  )
}

/* 07 ─ ID scan: auto-capture, no shutter */
export function Scan() {
  const { s, set, go } = useApp()
  const [phase, setPhase] = useState<'find' | 'steady' | 'read'>('find')
  useEffect(() => {
    const a = window.setTimeout(() => setPhase('steady'), 1400)
    const b = window.setTimeout(() => setPhase('read'), 2300)
    const c = window.setTimeout(() => go('selfie'), 3300)
    return () => [a, b, c].forEach(window.clearTimeout)
  }, [go])
  const trouble = () => { const n = s.scanFails + 1; set({ scanFails: n }); go(n >= 2 ? 'review' : 'unreadable') }
  const guide = phase === 'find' ? 'rgba(255,255,255,.55)' : 'var(--yellow)'
  return (
    <div className="screen">
      <div className="main center" style={{ gap: 8 }}>
        <St i={0}><h1 className="title" style={{ fontSize: 28 }}>Scan the front of your ID</h1></St>
        <St i={1}><p className="sub" style={{ fontSize: 16 }}>Flat surface. All four corners in.</p></St>
      </div>
      <St i={2} style={{ marginTop: 24 }}>
        <div className="camera">
          <motion.div initial={{ transform: 'translate(14px, 18px) rotate(-7deg) scale(0.92)' }} animate={{ transform: phase === 'find' ? 'translate(4px, 6px) rotate(-3deg) scale(0.97)' : 'translate(0px, 0px) rotate(0deg) scale(1)' }} transition={{ duration: phase === 'find' ? 1.2 : 0.5, ease: EASE_OUT }}
            style={{ width: 292, height: 184, borderRadius: 14, background: '#e8e4da', padding: 16, display: 'flex', gap: 12, boxShadow: '0 20px 40px rgba(0,0,0,.4)' }}>
            <div style={{ width: 70, height: 88, borderRadius: 8, background: '#c9c3b5' }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9, paddingTop: 8 }}>
              {[100, 70, 90, 60].map((w, i) => <div key={i} style={{ height: 7, width: `${w}%`, borderRadius: 4, background: '#c9c3b5' }} />)}
            </div>
          </motion.div>
          <svg className="guide" viewBox="0 0 390 360" fill="none" aria-hidden>
            {['M36 105v-22a14 14 0 0114-14h22', 'M318 69h22a14 14 0 0114 14v22', 'M354 255v22a14 14 0 01-14 14h-22', 'M72 291H50a14 14 0 01-14-14v-22'].map(d => (
              <path key={d} d={d} stroke={guide} strokeWidth="4" strokeLinecap="round" style={{ transition: 'stroke 200ms ease' }} />
            ))}
          </svg>
          <div className={`flash ${phase === 'read' ? 'go' : ''}`} />
        </div>
      </St>
      <div className="main center" style={{ marginTop: 22, gap: 16 }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={phase} className="pill" style={{ border: '1.5px solid var(--yellow)', background: 'transparent', color: 'var(--yellow)', height: 38, padding: '0 16px', fontSize: 14 }}
            initial={{ opacity: 0, filter: 'blur(3px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(3px)' }} transition={{ duration: 0.2 }} role="status">
            <span className="dot pulse" style={{ background: 'var(--yellow)' }} />
            {phase === 'find' ? 'Looking for your ID…' : phase === 'steady' ? 'Hold still, reading…' : 'Got it'}
          </motion.div>
        </AnimatePresence>
        <p className="small" style={{ color: 'var(--text-3)' }}>Glare? Step away from overhead lights.</p>
      </div>
      <div className="cta"><Link onClick={trouble}>Having trouble?</Link></div>
    </div>
  )
}

/* 08 ─ Selfie video: progress you make, not progress you wait for */
const TURNS = ['Slowly turn your\nhead to the left', 'Now slowly\nto the right', 'Look straight\nat the camera', 'Lovely. That’s you.']
export function Selfie() {
  const { go } = useApp()
  const [p, setP] = useState(0)
  useEffect(() => {
    const start = performance.now(); let raf = 0
    const tick = (t: number) => { const v = Math.min(1, (t - start) / 3600); setP(v); if (v < 1) raf = requestAnimationFrame(tick); else window.setTimeout(() => go('checking'), 600) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [go])
  const step = p >= 1 ? 3 : Math.min(2, Math.floor(p * 3))
  return (
    <div className="screen">
      <div className="main center" style={{ gap: 0, height: 64, justifyContent: 'flex-start' }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.h1 key={step} className="title" style={{ fontSize: 28, whiteSpace: 'pre-line' }}
            initial={{ opacity: 0, filter: 'blur(4px)', transform: 'translateY(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)', transform: 'translateY(0px)' }} exit={{ opacity: 0, filter: 'blur(4px)' }} transition={{ duration: 0.25, ease: EASE_OUT }}>
            {TURNS[step]}
          </motion.h1>
        </AnimatePresence>
      </div>
      <div style={{ display: 'grid', placeItems: 'center', marginTop: 34, position: 'relative' }}>
        <svg width="270" height="340" viewBox="0 0 270 340" aria-hidden>
          <ellipse cx="135" cy="170" rx="125" ry="160" fill="#2a2a2a" />
          <motion.g animate={{ transform: `translateX(${step === 0 ? -10 : step === 1 ? 10 : 0}px)` }} transition={{ duration: 0.9, ease: EASE_IN_OUT_ARR }}>
            <ellipse cx="135" cy="150" rx="52" ry="64" fill="#3a3a3a" />
            <path d="M40 320c10-60 50-92 95-92s85 32 95 92" fill="#3a3a3a" />
          </motion.g>
          <ellipse cx="135" cy="170" rx="133" ry="168" stroke="#3a3a3a" strokeWidth="3" fill="none" />
        </svg>
        <svg width="270" height="340" viewBox="0 0 270 340" style={{ position: 'absolute', overflow: 'visible' }} aria-hidden>
          <ellipse cx="135" cy="170" rx="168" ry="133" transform="rotate(-90 135 170)" pathLength={1} stroke="var(--yellow)" strokeWidth="3.5" fill="none" strokeLinecap="round"
            strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={p > 0.005 ? 1 : 0} />
        </svg>
      </div>
      <div className="main center" style={{ marginTop: 22, gap: 14 }}>
        <p style={{ color: 'var(--yellow)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }} role="progressbar" aria-valuenow={Math.round(p * 100)}>{Math.round(p * 100)}%</p>
        <p className="small" style={{ color: 'var(--text-3)' }}>Good light. Hats and sunglasses off.</p>
      </div>
      <div className="cta"><Link onClick={() => go('unreadable')}>Having trouble?</Link></div>
    </div>
  )
}
const EASE_IN_OUT_ARR = [0.77, 0, 0.175, 1] as const

/* 09 ─ Checking: the wait moves to the background */
export function Checking() {
  const { s, set, go } = useApp()
  const [n, setN] = useState(0)
  useEffect(() => {
    if (s.check === 'idle') set({ check: 'checking' })
    const a = window.setTimeout(() => setN(1), 350), b = window.setTimeout(() => setN(2), 470)
    return () => [a, b].forEach(window.clearTimeout)
  }, []) // eslint-disable-line
  const rows = ['ID read', 'Selfie matched']
  return (
    <div className="screen">
      <div className="main center">
        <Charm name="clearstar" size={132} drop />
        <div className="textblock">
          <St i={1}><Headline size={30} className="title t30" parts={["You're", 'done.', '->', '\n', "We'll take it from here."]} /></St>
          <St i={2}><p className="sub">The last check takes about a minute. Keep going, we'll let you know.</p></St>
        </div>
        <St i={3} className="content"><div className="card steps" style={{ textAlign: 'left' }}>
          {rows.map((r, i) => (
            <div className="step" key={r} style={{ color: 'var(--text-2)' }}>
              {n > i ? <span className="tick"><Icon.check /></span> : <span className="ring-spin" />}{r}
            </div>
          ))}
          <div className="step" style={{ fontWeight: 600 }}><span className="ring-spin" />Final checks, in the background</div>
        </div></St>
      </div>
      <div className="cta"><Btn onClick={() => go('faceid')}>Set up my goal</Btn></div>
    </div>
  )
}
