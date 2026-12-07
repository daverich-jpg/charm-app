import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ageOn, dobDate, GOAL_DEFAULTS, useApp, type Intent } from '../store'
import { Btn, Charm, charmSrc, EASE_OUT, Headline, Icon, Link, NumberEntry, Sheet, St, type CharmName } from '../ui'

import WORDMARK from '../wordmark-paths.json'

const BASE = import.meta.env.BASE_URL
/** Screens without auto-layout in Figma are placed by their Figma y. The viewport starts at y=130. */
const Y = (y: number) => y - 130

/* 01 ─ Welcome (Figma 1065:3325) */
// White wordmark + two sticker stars, straight from Figma's paths (Group 14: 385×149 at 3,99).
const WM = WORDMARK as { letters: string[]; stars: [string, string][] }
export function Welcome() {
  const { go, toast } = useApp()
  return (
    <div className="screen abs">
      <svg className="wm-group" style={{ position: 'absolute', left: 2, top: Y(99), width: 385.79, height: 149.45 }} viewBox="0 0 512.057 198.369" aria-label="charm" role="img">
        {WM.letters.map((d, i) => <path key={i} className="wm-letter" style={{ ['--i' as string]: i }} d={d} fill="#fff" />)}
        {WM.stars.map(([id, d], i) => <path key={id} className="wm-star" style={{ ['--i' as string]: i }} d={d} fill={id === 'Star 1' ? '#FD7603' : '#99C737'} />)}
      </svg>
      <div style={{ position: 'absolute', left: 88, top: Y(193) }}>
        <Charm name="keychain" size={216} drop delay={0.5} idle style={{ width: 216, height: 291 }} />
      </div>
      <St i={8} style={{ position: 'absolute', left: 24, right: 24, top: Y(504) }}>
        <p style={{ fontFamily: 'var(--f-serif)', fontStyle: 'normal', fontSize: 38, lineHeight: '38px', textAlign: 'center' }}>Make your own luck.</p>
      </St>
      <St i={9} style={{ position: 'absolute', left: 24, right: 24, top: Y(554), textAlign: 'center', fontSize: 17, lineHeight: '26px', color: '#cccccc' }}>
        <p>Save up for the stuff you actually want.</p>
        <p>Hit a goal → earn a charm</p>
      </St>
      <div style={{ position: 'absolute', left: 24, right: 24, top: Y(696), display: 'flex', flexDirection: 'column', gap: 18 }}>
        <St i={10}><Btn onClick={() => go('intent')}>Get started</Btn></St>
        <St i={11}><Link onClick={() => toast('Log in isn’t part of this prototype')} style={{ color: '#cccccc' }}>I already have an account</Link></St>
      </div>
    </div>
  )
}

/* 02 ─ What it's for (Figma 998:1626) */
const OPTIONS: { id: Intent; t: string; d: string; charm: CharmName }[] = [
  { id: 'want', t: 'Something I want', d: 'A trip, a festival, new trainers', charm: 'flower' },
  { id: 'payday', t: 'Making payday last', d: "Know what's safe to spend", charm: 'bolt' },
  { id: 'friends', t: 'Stuff with friends', d: 'Split bills, save up together', charm: 'heart' },
  { id: 'bills', t: 'Staying on top of bills', d: 'Never get caught out', charm: 'pill' },
]
export function IntentScreen() {
  const { s, set, go, framed } = useApp()
  return (
    <div className="screen" style={{ paddingBottom: 18 }}>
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
                    <img src={charmSrc(o.charm)} width={46} height={46} alt="" />
                    <div><div className="t">{o.t}</div><div className="d">{o.d}</div></div>
                    <span className="radio"><Icon.check /></span>
                  </div>
                  <div className={`expand ${on ? 'open' : ''}`}>
                    <div>
                      <div className="box" style={{ marginTop: 23, height: 48, borderRadius: 12, background: 'var(--black)', border: 0, padding: '0 14px', fontSize: 16 }} onClick={e => e.stopPropagation()}>
                        <input value={s.goalName} aria-label="Name your goal" autoFocus={framed && on} onChange={e => set({ goalName: e.target.value })} style={{ fontSize: 16, caretColor: '#fff' }} />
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
        <St i={2} className="content" style={{ gap: 16 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <div className="box" style={{ width: 88, justifyContent: 'center', padding: 0, flex: 'none' }}>+44</div>
            <div className="field" style={{ flex: 1 }}><span className="label">Mobile</span>
              <div className="box focus">{pretty || <span style={{ color: '#5e5e5e' }}>7700 900123</span>}<span className="caret" /></div>
            </div>
          </div>
          <Btn disabled={!valid} loading={sending} onClick={send}>Text me the code</Btn>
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
          <p className={`hint ${err ? 'err' : ''}`} style={{ fontWeight: 500, lineHeight: '20px' }} role="status">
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
  const seg = { textAlign: 'center' as const }
  return (
    <div className="screen">
      <div className="main">
        <div className="textblock">
          <St i={0}><h1 className="title">What should we<br />call you?</h1></St>
          <St i={1}><p className="sub">First name's fine. Your full name comes off your ID later.</p></St>
        </div>
        <div className="content" style={{ gap: 16 }}>
          <St i={2} className="field"><label className="label" htmlFor="nm">Name</label>
            <div className="box"><input id="nm" value={s.name} placeholder="Tobi" autoComplete="given-name" onChange={e => set({ name: e.target.value })} /></div>
          </St>
          <St i={3} className="field"><span className="label">Date of birth</span>
            <div className="box" style={{ gap: 6 }}>
              <input ref={dd} style={{ ...seg, width: 26 }} inputMode="numeric" placeholder="DD" aria-label="Day" value={parts[0]} onChange={e => setPart(0, e.target.value)} />
              <span style={{ color: parts[0] ? '#fff' : '#5e5e5e' }}>/</span>
              <input ref={mm} style={{ ...seg, width: 30 }} inputMode="numeric" placeholder="MM" aria-label="Month" value={parts[1]} onChange={e => setPart(1, e.target.value)}
                onKeyDown={e => e.key === 'Backspace' && !parts[1] && dd.current?.focus()} />
              <span style={{ color: parts[1] ? '#fff' : '#5e5e5e' }}>/</span>
              <input ref={yy} style={{ ...seg, width: 50 }} inputMode="numeric" placeholder="YYYY" aria-label="Year" value={parts[2]} onChange={e => setPart(2, e.target.value)}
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
              <div><div className="rt">{r.t}</div><div className="rd">{r.d}</div></div></div></St>
          ))}
          <St i={5}><p className="note" style={{ gap: 14, paddingLeft: 4, lineHeight: 1.45 }}><span style={{ flex: 'none', marginTop: 2 }}><Icon.lock /></span>Your ID and selfie are only used to confirm it's you. Never shared, never sold.</p></St>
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

/* 07 ─ ID scan: auto-capture, no shutter (Figma 972:185) */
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
    <div className="screen abs">
      <St i={0} style={{ position: 'absolute', left: 24, right: 24, top: Y(158), textAlign: 'center' }}>
        <h1 className="title" style={{ fontSize: 28, lineHeight: '34px' }}>Scan the front of your ID</h1>
        <p style={{ fontSize: 16, lineHeight: '21px', color: 'var(--text-2)', marginTop: 4 }}>Flat surface. All four corners in.</p>
      </St>
      <div style={{ position: 'absolute', left: 0, right: 0, top: Y(260), height: 360, background: '#262626', overflow: 'hidden' }}>
        <motion.div initial={{ transform: 'translate(14px, 18px) rotate(-8deg) scale(0.92)' }} animate={{ transform: phase === 'find' ? 'translate(4px, 6px) rotate(-4deg) scale(0.97)' : 'translate(0px, 0px) rotate(-2deg) scale(1)' }} transition={{ duration: phase === 'find' ? 1.2 : 0.5, ease: EASE_OUT }}
          style={{ position: 'absolute', left: 46, top: 91, width: 298, height: 194, borderRadius: 14, background: '#e8e4da', boxShadow: '0 20px 40px rgba(0,0,0,.4)' }}>
          <div style={{ position: 'absolute', left: 23, top: 19, width: 120, height: 14, borderRadius: 5, background: '#beb7a6' }} />
          <div style={{ position: 'absolute', left: 19, top: 41, width: 75, height: 94, borderRadius: 8, background: '#c9c3b5' }} />
          {[[112, 48, 150], [111, 70, 110], [111, 92, 150], [110, 114, 110]].map(([x, y, w], i) => <div key={i} style={{ position: 'absolute', left: x, top: y, width: w, height: 14, borderRadius: 5, background: '#c9c3b5' }} />)}
          <div style={{ position: 'absolute', left: 18, top: 151, width: 256, height: 21, borderRadius: 6, background: '#c9c3b5' }} />
        </motion.div>
        <svg style={{ position: 'absolute', left: 38, top: 77 }} width="314" height="206" viewBox="0 0 314 206" fill="none" aria-hidden>
          {['M2 36V16A14 14 0 0116 2h20', 'M278 2h20a14 14 0 0114 14v20', 'M312 170v20a14 14 0 01-14 14h-20', 'M36 204H16A14 14 0 012 190v-20'].map(d => (
            <path key={d} d={d} stroke={guide} strokeWidth="4" strokeLinecap="round" style={{ transition: 'stroke 200ms ease' }} />
          ))}
        </svg>
        <div className={`flash ${phase === 'read' ? 'go' : ''}`} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: Y(642), display: 'flex', justifyContent: 'center' }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={phase} className="pill" style={{ border: '1px solid var(--yellow)', background: 'transparent', color: 'var(--yellow)', height: 40, padding: '0 18px', fontSize: 15, fontWeight: 500, gap: 8 }}
            initial={{ opacity: 0, filter: 'blur(3px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(3px)' }} transition={{ duration: 0.2 }} role="status">
            <span className="dot pulse" style={{ background: 'var(--yellow)', width: 8, height: 8 }} />
            {phase === 'find' ? 'Looking for your ID…' : phase === 'steady' ? 'Hold still, reading…' : 'Got it'}
          </motion.div>
        </AnimatePresence>
      </div>
      <p style={{ position: 'absolute', left: 24, right: 24, top: Y(706), textAlign: 'center', fontSize: 15, lineHeight: '20px', color: 'var(--text-2)' }}>Glare? Step away from overhead lights.</p>
      <div style={{ position: 'absolute', left: 24, right: 24, top: Y(800) }}><Link onClick={trouble}>Having trouble?</Link></div>
    </div>
  )
}

/* 08 ─ Selfie video: progress you make, not progress you wait for (Figma 972:223) */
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
    <div className="screen abs">
      <div style={{ position: 'absolute', left: 24, right: 24, top: Y(158), textAlign: 'center' }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.h1 key={step} className="title" style={{ fontSize: 28, lineHeight: 1.05, whiteSpace: 'pre-line' }}
            initial={{ opacity: 0, filter: 'blur(4px)', transform: 'translateY(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)', transform: 'translateY(0px)' }} exit={{ opacity: 0, filter: 'blur(4px)' }} transition={{ duration: 0.25, ease: EASE_OUT }}>
            {TURNS[step]}
          </motion.h1>
        </AnimatePresence>
      </div>
      {/* ring 270×340 at (60,256); oval 250×320 at (70,266) */}
      <svg style={{ position: 'absolute', left: 57, top: Y(253), overflow: 'visible' }} width="276" height="346" viewBox="-3 -3 276 346" aria-hidden>
        <defs><clipPath id="oval"><ellipse cx="135" cy="170" rx="125" ry="160" /></clipPath></defs>
        <ellipse cx="135" cy="170" rx="125" ry="160" fill="#2a2a2a" />
        <motion.g clipPath="url(#oval)" animate={{ transform: `translateX(${step === 0 ? -10 : step === 1 ? 10 : 0}px)` }} transition={{ duration: 0.9, ease: [0.77, 0, 0.175, 1] }}>
          <ellipse cx="135" cy="159" rx="75" ry="95" fill="#3a3a3a" />
          <ellipse cx="135" cy="304" rx="110" ry="60" fill="#3a3a3a" />
        </motion.g>
        <ellipse cx="135" cy="170" rx="135" ry="170" stroke="#6b6b6b" strokeWidth="6" fill="none" />
        <ellipse cx="135" cy="170" rx="170" ry="135" transform="rotate(-90 135 170)" pathLength={1} stroke="var(--yellow)" strokeWidth="6" fill="none" strokeLinecap="round"
          strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={p > 0.005 ? 1 : 0} />
      </svg>
      <p style={{ position: 'absolute', left: 24, right: 24, top: Y(614), textAlign: 'center', color: 'var(--yellow)', fontWeight: 600, fontSize: 15, lineHeight: '20px', fontVariantNumeric: 'tabular-nums' }} role="progressbar" aria-valuenow={Math.round(p * 100)}>{Math.round(p * 100)}%</p>
      <p style={{ position: 'absolute', left: 24, right: 24, top: Y(670), textAlign: 'center', fontSize: 15, lineHeight: '20px', color: 'var(--text-2)' }}>Good light. Hats and sunglasses off.</p>
      <div style={{ position: 'absolute', left: 24, right: 24, top: Y(800) }}><Link onClick={() => go('unreadable')}>Having trouble?</Link></div>
    </div>
  )
}

/* 09 ─ Checking: the wait moves to the background (Figma 972:253) */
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
          <St i={1}><Headline parts={["You're", 'done.', '->', '\n', "We'll take it from here."]} /></St>
          <St i={2}><p className="sub">The last check takes about a minute. Keep going, we'll let you know.</p></St>
        </div>
        <St i={3} className="content">
          <div className="card" style={{ position: 'relative', height: 186, textAlign: 'left' }}>
            {[...rows, 'Final checks, in the background'].map((r, i) => (
              <div key={r} style={{ position: 'absolute', left: 17, right: 17, top: 21 + i * 56, height: 28, display: 'flex', alignItems: 'center', gap: 16, fontSize: 17, fontWeight: i === 2 ? 600 : 500, color: i === 2 ? '#fff' : 'var(--text-2)' }}>
                {i < 2 && n > i ? <span className="tick"><Icon.check /></span> : <span className="ring-spin" />}{r}
              </div>
            ))}
            {[67, 123].map(t => <span key={t} style={{ position: 'absolute', left: 61, width: 262, top: t, height: 1, background: 'var(--line)' }} />)}
          </div>
        </St>
      </div>
      <div className="cta"><Btn onClick={() => go('faceid')}>Set up my goal</Btn></div>
    </div>
  )
}
