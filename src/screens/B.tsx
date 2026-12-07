import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState, type CSSProperties } from 'react'
import { ageOn, dobDate, fmtDate, money2, useApp, weekly, type Check } from '../store'
import { Btn, Charm, charmSrc, CountUp, EASE_OUT, Headline, Icon, Link, NumberEntry, St } from '../ui'

/** Figma y → viewport y (the viewport always starts at y=130, under the header row). */
const Y = (y: number) => y - 130
const abs = (x: number, y: number, extra: CSSProperties = {}): CSSProperties => ({ position: 'absolute', left: x, top: Y(y), ...extra })
/** Empty charm slot: 48×48, radius 16, 1px #6B6B6B (outline token) with a 4/4 dash (as in Figma) */
const EmptySlot = ({ fill }: { fill: string }) => (
  <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden style={{ position: 'absolute', inset: 0 }}><rect x=".5" y=".5" width="47" height="47" rx="15.5" fill={fill} stroke="#6B6B6B" strokeDasharray="4 4" /></svg>
)
const FlatStar = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden><path d="M14 2.6l3.3 6.9 7.5 1-5.5 5.2 1.4 7.5L14 19.6l-6.7 3.6 1.4-7.5L3.2 10.5l7.5-1z" fill="var(--yellow)" stroke="var(--yellow)" strokeWidth="2.2" strokeLinejoin="round" /></svg>
)

/* The background ID check, as a pill (Figma: 31 tall, SemiBold 13) */
export function CheckPill({ check }: { check: Check }) {
  const verified = check === 'verified'
  return (
    <div className="pill" role="status" aria-live="polite" style={{ height: 31, padding: '0 12px 0 10px', gap: 6, fontSize: 13, fontWeight: 600, background: 'var(--surface)', alignSelf: 'flex-start' }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={verified ? 'v' : 'c'} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          initial={{ opacity: 0, filter: 'blur(3px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(3px)' }} transition={{ duration: 0.2 }}>
          <span className={verified ? '' : 'pulse'} style={{ width: 8, height: 8, borderRadius: 4, background: verified ? '#1E7A3E' : '#E0B400', animation: verified ? undefined : 'pulse 1.4s ease-in-out infinite' }} />
          {verified ? 'ID verified' : 'ID check'}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}

/* 10 ─ Face ID (Figma 1019:1884) */
export function FaceId() {
  const { s, go } = useApp()
  const [scan, setScan] = useState<'off' | 'scan' | 'ok'>('off')
  const start = () => {
    setScan('scan')
    window.setTimeout(() => setScan('ok'), 1100)
    window.setTimeout(() => go('goal'), 1750)
  }
  return (
    <div className="screen">
      <div className="main center">
        <St i={0}><CheckPill check={s.check === 'idle' ? 'checking' : s.check} /></St>
        <Charm name="padlock" size={180} drop />
        <div className="textblock">
          <St i={1}><h1 className="title">Your face is<br />your password</h1></St>
          <St i={2}><p className="sub">Turn on Face ID so only you can open Charm. Nothing to remember.</p></St>
        </div>
        <St i={3} className="content"><div className="card" style={{ height: 76, display: 'flex', alignItems: 'center', gap: 18, padding: '0 18px 0 22px', textAlign: 'left', fontSize: 14, fontWeight: 500, lineHeight: '20px' }}>
          <span style={{ flex: 'none' }}><Icon.lock /></span>We'll never ask for your passcode or Face ID by text, email or phone.
        </div></St>
      </div>
      <div className="cta">
        <Btn onClick={start}>Turn on Face ID</Btn>
        <Btn kind="secondary" style={{ borderColor: 'var(--yellow)', color: 'var(--yellow)' }} onClick={() => go('passcode')}>Use a passcode instead</Btn>
      </div>
      <AnimatePresence>
        {scan !== 'off' && (
          <motion.div className="overlay-faceid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            <motion.div className="faceid-card" initial={{ opacity: 0, transform: 'scale(0.92)' }} animate={{ opacity: 1, transform: 'scale(1)' }} transition={{ duration: 0.22, ease: EASE_OUT }}>
              <AnimatePresence mode="popLayout" initial={false}>
                {scan === 'scan' ? (
                  <motion.div key="s" exit={{ opacity: 0, filter: 'blur(3px)', transform: 'scale(0.9)' }} transition={{ duration: 0.18 }} animate={{ opacity: [0.5, 1, 0.5] }} style={{ color: '#fff' }}>
                    <Icon.face size={66} sw={1.4} />
                  </motion.div>
                ) : (
                  <motion.div key="ok" initial={{ opacity: 0, transform: 'scale(0.7)' }} animate={{ opacity: 1, transform: 'scale(1)' }} transition={{ type: 'spring', duration: 0.4, bounce: 0.25 }}
                    style={{ width: 66, height: 66, borderRadius: 33, border: '3px solid var(--green)', display: 'grid', placeItems: 'center', color: 'var(--green)' }}>
                    <Icon.check size={30} w={2.2} />
                  </motion.div>
                )}
              </AnimatePresence>
              Face ID
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* 17 ─ Passcode, with weak-code rules and confirm (Figma 976:166) */
const weakReason = (c: string) => {
  if (/^(\d)\1+$/.test(c)) return 'No repeats like 111111'
  if ('01234567890'.includes(c) || '09876543210'.includes(c)) return 'No runs like 123456'
  return null
}
export function Passcode() {
  const { go } = useApp()
  const [code, setCode] = useState('')
  const [first, setFirst] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [shake, setShake] = useState(0)
  useEffect(() => {
    if (code.length < 6) return
    const t = window.setTimeout(() => {
      if (!first) {
        const w = weakReason(code)
        if (w) { setErr(`${w}. Try another.`); setShake(n => n + 1); setCode(''); return }
        setFirst(code); setCode(''); setErr(null); return
      }
      if (code === first) go('goal')
      else { setErr("Those didn't match. Start again."); setShake(n => n + 1); setFirst(null); setCode('') }
    }, 180)
    return () => window.clearTimeout(t)
  }, [code, first, go])
  const rules = ['Not your birthday', 'No runs like 123456', 'No repeats like 111111']
  return (
    <div className="screen">
      <div className="main">
        <div className="textblock">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.h1 key={first ? 'c' : 'm'} className="title" initial={{ opacity: 0, filter: 'blur(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(4px)' }} transition={{ duration: 0.2 }}>
              {first ? <>Type it<br />one more time</> : <>Make a 6-digit<br />passcode</>}
            </motion.h1>
          </AnimatePresence>
          <St i={1}><p className="sub">You'll use it to open Charm when Face ID can't. Make it hard to guess.</p></St>
        </div>
        <div className="content" style={{ gap: 12 }}>
          <div key={shake} className={shake ? 'shake' : ''} style={{ display: 'flex', gap: 22, justifyContent: 'center' }} aria-label={`${code.length} of 6 digits`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} style={{ width: 20, height: 20, borderRadius: 10, border: '2px solid #fff', background: i < code.length ? '#fff' : 'transparent', transition: 'background-color 100ms ease' }} />
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: 8, rowGap: 10 }}>
            {rules.map(r => <span key={r} className="pill" style={{ height: 34, padding: '0 12px', fontSize: 14, fontWeight: 500, color: err?.startsWith(r) ? 'var(--red)' : 'var(--text-2)', transition: 'color 160ms ease' }}>{r}</span>)}
          </div>
          <p role="status" style={{ marginTop: 18, fontSize: 14, fontWeight: 500, lineHeight: 1.4, color: err ? 'var(--red)' : 'var(--text-2)' }}>{err ?? "We'll never ask for your passcode. Not by text, email or phone."}</p>
        </div>
      </div>
      <NumberEntry value={code} max={6} onChange={setCode} />
    </div>
  )
}

/* 11 ─ Set your goal (Figma 974:135) */
const charmFor = (i: string) => (i === 'want' ? 'plane' : i === 'payday' ? 'bolt' : i === 'friends' ? 'heart' : 'pill') as 'plane'
export function Goal() {
  const { s, set, go } = useApp()
  const wk = weekly(s.target, 0, s.by)
  const lab: CSSProperties = { fontSize: 14, fontWeight: 500, lineHeight: '18px', color: 'var(--text-2)' }
  return (
    <div className="screen">
      <div className="main">
        <St i={0}><CheckPill check={s.check === 'idle' ? 'verified' : s.check} /></St>
        <div className="textblock">
          <St i={1}><Headline parts={['Set', 'your', { charm: charmFor(s.intent), size: 54 }, 'goal']} /></St>
          <St i={2}><p className="sub">We started it from what you picked. Change anything you like.</p></St>
        </div>
        <div className="content">
          <St i={3}><div className="card" style={{ position: 'relative', height: 300 }}>
            <div style={{ position: 'absolute', left: 15, top: 13 }}><Charm name={charmFor(s.intent)} size={64} drop delay={0.2} /></div>
            <div style={{ position: 'absolute', left: 91, top: 21 }}><div style={lab}>Goal name</div><div style={{ fontSize: 20, fontWeight: 600, lineHeight: '26px', marginTop: 2 }}>{s.goalName}</div></div>
            <span style={{ position: 'absolute', left: 19, top: 95, width: 302, height: 1, background: 'var(--line)' }} />
            <div style={{ ...lab, position: 'absolute', left: 19, top: 108 }}>Target</div>
            <div className="title" style={{ position: 'absolute', left: 19, top: 126, fontSize: 56, lineHeight: '67px' }}><CountUp to={s.target} /></div>
            <div style={{ ...lab, position: 'absolute', left: 19, top: 205 }}>By</div>
            <div style={{ position: 'absolute', left: 19, top: 231, display: 'flex', gap: 8 }}>
              {([['jun', '30 June', 96], ['may', '31 May', 88]] as const).map(([k, l, w]) => (
                <button key={k} className={`chip ${s.by === k ? 'on' : ''}`} style={{ width: w, padding: 0, fontWeight: 600 }} onClick={() => set({ by: k })}>{l}</button>
              ))}
              <button className="chip" style={{ width: 102, padding: 0, fontWeight: 600 }} onClick={() => set({ by: s.by === 'jun' ? 'may' : 'jun' })}>Pick date</button>
            </div>
          </div></St>
          <St i={4}><div style={{ height: 64, borderRadius: 20, background: 'var(--raised)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 18px', fontWeight: 500, fontSize: 15 }}>
            <FlatStar size={24} />
            <span>Save about <CountUp to={wk} duration={0.35} /> a week to get there.</span>
          </div></St>
        </div>
      </div>
      <div className="cta"><Btn onClick={() => go('move')}>Create my goal</Btn></div>
    </div>
  )
}

/* 12 ─ First move, optimistic (Figma 974:177) */
export function Move() {
  const { s, set, go } = useApp()
  const [other, setOther] = useState(false)
  const pay = () => { set({ paid: 'pending' }); go('unlocked') }
  const amt = money2(s.amount).replace('.00', '')
  return (
    <div className="screen">
      <div className="main">
        <div className="textblock">
          <St i={0}><Headline parts={['Add', '->', s.goalName]} /></St>
          <St i={1}><p className="sub">Even £5 gets it moving. Any amount works.</p></St>
        </div>
        <St i={2} className="content">
          {other ? (
            <div className="title" style={{ fontSize: 88, lineHeight: '106px', display: 'flex' }}>£
              <input autoFocus inputMode="decimal" aria-label="Amount" value={s.amount || ''} placeholder="0" style={{ font: 'inherit', letterSpacing: 'inherit', width: '100%' }}
                onChange={e => set({ amount: Math.min(5000, +e.target.value.replace(/[^\d.]/g, '') || 0) })} />
            </div>
          ) : (
            <div className="title" style={{ fontSize: 88, lineHeight: '106px' }}><CountUp to={s.amount} duration={0.3} /></div>
          )}
          <div style={{ display: 'flex', gap: 8 }}>
            {[1, 5, 10].map(a => <button key={a} className={`chip ${!other && s.amount === a ? 'on' : ''}`} style={{ width: 76, padding: 0, fontWeight: 600 }} onClick={() => { setOther(false); set({ amount: a }) }}>£{a}</button>)}
            <button className={`chip ${other ? 'on' : ''}`} style={{ width: 90, padding: 0, fontWeight: 600 }} onClick={() => setOther(true)}>Other</button>
          </div>
          <div className="card" style={{ height: 64, display: 'flex', alignItems: 'center', gap: 14, padding: '0 23px 0 15px' }}>
            <span style={{ width: 40, height: 28, borderRadius: 6, background: 'var(--line)', position: 'relative', flex: 'none' }}><span style={{ position: 'absolute', left: 6, top: 18, width: 16, height: 4, borderRadius: 2, background: 'var(--yellow)' }} /></span>
            <div><div style={{ fontWeight: 600, fontSize: 16, lineHeight: '21px' }}>Debit card •• 4021</div><div style={{ fontSize: 13, lineHeight: '17px', color: 'var(--text-2)', marginTop: 1 }}>Pay from</div></div>
            <button style={{ marginLeft: 'auto', fontWeight: 600, fontSize: 15 }}>Change</button>
          </div>
          <div className="card" style={{ position: 'relative', height: 150 }}>
            {[['You add', money2(s.amount)], ['Fee (example)', '£0.00'], ['Goal gets', money2(s.amount)]].map(([k, v], i) => (
              <div key={i} style={{ position: 'absolute', left: 17, right: 17, top: 19 + i * 42, display: 'flex', justifyContent: 'space-between', fontSize: 16, lineHeight: '21px' }}>
                <span style={{ color: 'var(--text-2)' }}>{k}</span><b style={{ fontWeight: i === 2 ? 700 : 600, fontVariantNumeric: 'tabular-nums' }}>{v}</b>
              </div>
            ))}
            {[50, 92].map(t => <span key={t} style={{ position: 'absolute', left: 17, right: 17, top: t, height: 1, background: 'var(--line)' }} />)}
          </div>
        </St>
      </div>
      <div className="cta">
        <Btn disabled={!s.amount} onClick={pay}>Add {amt}</Btn>
        <Link className="link reg" onClick={() => { set({ paid: 'none' }); go('home') }}>Skip for now</Link>
      </div>
    </div>
  )
}

/* 13 ─ Charm unlocked: the payoff, the only bounce in the app (Figma 978:229) */
export function Unlocked() {
  const { s, set, go, back, toast } = useApp()
  const [landed, setLanded] = useState(false)
  const [fail, setFail] = useState(false)
  useEffect(() => {
    if (s.paid !== 'pending') return
    const t = window.setTimeout(() => {
      if (s.failPayment) { setFail(true); set({ paid: 'failed' }) }
      else { set({ paid: 'ok', charms: Math.max(1, s.charms) }); toast(`${money2(s.amount).replace('.00', '')} landed in ${s.goalName}`, charmSrc('star')) }
    }, 1500)
    return () => window.clearTimeout(t)
  }, []) // eslint-disable-line
  const pct = Math.max(1, Math.round((s.amount / s.target) * 100))
  const share = async () => {
    const data = { title: 'Charm', text: `I just started saving for ${s.goalName} on Charm.` }
    if (navigator.share) { try { await navigator.share(data) } catch { /* dismissed */ } } else toast('Link copied. Go show off.')
  }
  return (
    <div className="screen abs">
      <motion.div style={abs(24, 95)} animate={fail ? { transform: 'translateY(520px) rotate(28deg)', opacity: 0 } : {}} transition={{ duration: 0.7, ease: [0.55, 0, 0.9, 0.4] }}>
        <Charm name="star-render" size={342} drop delay={0.1} onLanded={() => setLanded(true)} />
      </motion.div>
      <AnimatePresence mode="wait" initial={false}>
        {!fail ? (
          <motion.div key="ok" style={{ ...abs(24, 383), right: 24, textAlign: 'center' }} exit={{ opacity: 0, filter: 'blur(4px)' }} transition={{ duration: 0.2 }}>
            <St i={4}><p className="serif" style={{ fontSize: 44, lineHeight: '57px', color: 'var(--yellow)' }}>Charm unlocked</p></St>
            <St i={5}><h1 className="title" style={{ fontSize: 36, lineHeight: '43px' }}>First {money2(s.amount).replace('.00', '')} saved</h1></St>
            <St i={6}><p style={{ fontSize: 16, lineHeight: '21px', color: 'var(--text-2)', marginTop: 16 }}>You're {pct}% of the way to {s.goalName}.<br />Charms mark every goal you hit.</p></St>
          </motion.div>
        ) : (
          <motion.div key="f" style={{ ...abs(24, 400), right: 24, textAlign: 'center' }} initial={{ opacity: 0, filter: 'blur(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 0.25, delay: 0.3 }}>
            <h1 className="title">That didn't go through</h1>
            <p className="sub" style={{ marginTop: 12 }}>Your bank said no this time. Nothing was taken. Try again or use another card.</p>
          </motion.div>
        )}
      </AnimatePresence>
      {!fail && (
        <St i={7} style={{ ...abs(30, 588), display: 'flex', gap: 8 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ position: 'relative', width: 48, height: 48, borderRadius: 16, display: 'grid', placeItems: 'center', background: i === 0 && landed ? 'var(--pink)' : 'transparent', transition: 'background-color 200ms ease' }}>
              {!(i === 0 && landed) && <EmptySlot fill="#1C1C1C" />}
              {i === 0 && landed && <motion.span initial={{ opacity: 0, transform: 'scale(0.6)' }} animate={{ opacity: 1, transform: 'scale(1)' }} transition={{ type: 'spring', duration: 0.5, bounce: 0.2 }}><FlatStar /></motion.span>}
            </div>
          ))}
        </St>
      )}
      <div style={{ ...abs(24, 696), right: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {!fail ? (<>
          <Btn onClick={() => { set({ charms: Math.max(1, s.charms) }); go('home') }}>Add to my keychain</Btn>
          <Btn kind="secondary" style={{ borderWidth: 1, borderColor: '#fff' }} onClick={share}>Show my friends</Btn>
        </>) : (<>
          <Btn onClick={() => { set({ paid: 'none', failPayment: false }); back() }}>Try again</Btn>
          <Btn kind="secondary" style={{ borderWidth: 1, borderColor: '#fff' }} onClick={() => { set({ paid: 'none' }); go('home') }}>Do it later</Btn>
        </>)}
      </div>
    </div>
  )
}

/* 14 ─ Home: lands with the goal live, never empty (Figma 974:255) */
export function Home() {
  const { s, set, toast } = useApp()
  const saved = s.paid === 'ok' || s.paid === 'pending' ? s.amount : 0
  const wk = weekly(s.target, saved, s.by)
  const name = s.name.trim() || 'Tobi'
  const [tab, setTab] = useState(0)
  const pill: CSSProperties = { height: 44, borderRadius: 22, fontSize: 15, fontWeight: 600, display: 'grid', placeItems: 'center' }
  return (
    <div className="screen abs">
      <St i={0} style={{ ...abs(24, 86), right: 24, height: 40, display: 'flex', alignItems: 'center' }}>
        <span style={{ fontSize: 18, fontWeight: 600 }}>Hey, {name}</span>
        <span style={{ marginLeft: 'auto', width: 40, height: 40, borderRadius: 20, background: 'var(--pink)', display: 'grid', placeItems: 'center', fontWeight: 600, fontSize: 17 }}>{name[0].toUpperCase()}</span>
      </St>
      <St i={1} style={abs(24, 146)}>
        <div style={{ fontSize: 14, fontWeight: 500, lineHeight: '18px', color: 'var(--text-2)' }}>Main balance</div>
        <div className="title" style={{ fontSize: 46, lineHeight: '55px' }}>£0.00</div>
        <div style={{ display: 'flex', gap: 10, marginTop: 17 }}>
          <button className="btn primary" style={{ ...pill, width: 130 }} onClick={() => toast('Add money isn’t part of this prototype')}>Add money</button>
          <button className="btn" style={{ ...pill, width: 90, background: 'var(--surface)' }} onClick={() => toast('Send isn’t part of this prototype')}>Send</button>
        </div>
      </St>
      <St i={2} style={{ ...abs(24, 300), width: 342 }}><div className="card" style={{ height: 132, position: 'relative' }}>
        <div style={{ position: 'absolute', left: 243, top: 7 }}><Charm name={charmFor(s.intent)} size={84} /></div>
        <div style={{ position: 'absolute', left: 19, top: 17, fontSize: 15, fontWeight: 600, lineHeight: '20px' }}>{s.goalName}</div>
        <div className="title" style={{ position: 'absolute', left: 19, top: 41, fontSize: 30, lineHeight: '36px', color: 'var(--yellow)' }}><CountUp to={saved} duration={0.9} /> → £{s.target}</div>
        <div style={{ position: 'absolute', left: 19, top: 83, fontSize: 13, lineHeight: '17px', color: 'var(--text-2)' }}>{saved ? `£${wk} a week keeps you on track` : `Start with any amount. £${wk} a week gets you there.`}</div>
        <div style={{ position: 'absolute', left: 19, top: 105, display: 'flex', gap: 6 }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} style={{ width: 24, height: 10, borderRadius: 4, background: 'var(--line)', overflow: 'hidden' }}>
              {i === 0 && saved > 0 && <motion.span style={{ display: 'block', height: '100%', background: 'var(--yellow)', transformOrigin: 'left' }} initial={{ transform: 'scaleX(0)' }} animate={{ transform: 'scaleX(1)' }} transition={{ duration: 0.6, delay: 0.5, ease: EASE_OUT }} />}
            </span>
          ))}
        </div>
      </div></St>
      <St i={3} style={{ ...abs(24, 452), right: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 20 }}><span style={{ fontWeight: 600, fontSize: 15 }}>Your charms</span><span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-2)', paddingRight: 15 }}>{s.charms} of 6</span></div>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ position: 'relative', width: 48, height: 48, borderRadius: 16, display: 'grid', placeItems: 'center', background: i < s.charms ? 'var(--pink)' : 'transparent' }}>
              {i >= s.charms && <EmptySlot fill="#0F0F0F" />}
              {i < s.charms && <motion.span initial={{ opacity: 0, transform: 'scale(0.6) translateY(-12px)' }} animate={{ opacity: 1, transform: 'scale(1) translateY(0px)' }} transition={{ type: 'spring', duration: 0.5, bounce: 0.2, delay: 0.45 }}><FlatStar /></motion.span>}
            </div>
          ))}
        </div>
      </St>
      <AnimatePresence initial={false}>
        {s.notify === 'ask' && (
          <motion.div key="n" style={{ ...abs(24, 552), width: 342 }} exit={{ opacity: 0, transform: 'translateY(8px) scale(0.98)', transition: { duration: 0.18 } }}>
            <St i={4}><div style={{ height: 176, borderRadius: 28, background: 'var(--yellow)', color: 'var(--black)', position: 'relative' }}>
              <div style={{ position: 'absolute', left: 266, top: 10 }}><Charm name="bolt" size={64} /></div>
              <div style={{ position: 'absolute', left: 20, top: 20, width: 240, fontWeight: 600, fontSize: 17, lineHeight: 1.3 }}>Heads-up on payday?</div>
              <p style={{ position: 'absolute', left: 20, top: 68, width: 302, fontSize: 14, lineHeight: 1.45, color: '#2B2B00' }}>We'll only ping you about money in, your goals and anything that looks off.</p>
              <div style={{ position: 'absolute', left: 20, top: 118, display: 'flex', gap: 8 }}>
                <button className="btn" style={{ ...pill, height: 40, borderRadius: 20, width: 120, background: 'var(--black)', color: '#fff' }} onClick={() => { set({ notify: 'on' }); toast("You're set. We'll ping you on payday.") }}>Turn on</button>
                <button className="btn" style={{ ...pill, height: 40, borderRadius: 20, width: 104, border: '1.5px solid var(--black)', color: 'var(--black)' }} onClick={() => set({ notify: 'off' })}>Not now</button>
              </div>
            </div></St>
          </motion.div>
        )}
      </AnimatePresence>
      <nav style={{ position: 'absolute', left: 0, right: 0, top: Y(748), height: 96, background: 'var(--surface)', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', paddingTop: 14 }}>
        {['Home', 'Goals', 'Send', 'Me'].map((t, i) => (
          <button key={t} onClick={() => { setTab(i); if (i) toast(`${t} isn’t part of this prototype`) }} aria-current={tab === i}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, fontSize: 12, lineHeight: '16px', fontWeight: tab === i ? 600 : 500, color: tab === i ? '#fff' : 'var(--text-2)' }}>
            <span style={{ color: tab === i ? '#fff' : 'var(--text-3)', height: 24, transition: 'color 150ms ease' }}>{[<Icon.home />, <Icon.goals />, <Icon.send />, <Icon.me />][i]}</span>{t}
          </button>
        ))}
      </nav>
    </div>
  )
}

/* 15 ─ ID unreadable (not on the board right now; kept consistent with the rest) */
export function Unreadable() {
  const { go, back } = useApp()
  const tips = ['Lay it flat on a dark surface', 'Turn off lights right above you', 'Fit all four corners in the frame']
  return (
    <div className="screen">
      <div className="main">
        <div className="textblock">
          <St i={0}><h1 className="title">That didn't scan</h1></St>
          <St i={1}><p className="sub">Not your fault. Usually glare or a corner out of frame.</p></St>
        </div>
        <div className="content">
          <St i={2}><div style={{ height: 180, borderRadius: 20, background: '#2a2a2a', position: 'relative', overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
            <div style={{ width: 230, height: 145, borderRadius: 12, background: '#e8e4da', transform: 'rotate(-6deg)', display: 'flex', gap: 10, padding: 14 }}>
              <div style={{ width: 54, height: 70, borderRadius: 6, background: '#c9c3b5' }} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 6 }}>{[100, 70, 90].map((w, i) => <div key={i} style={{ height: 6, width: `${w}%`, borderRadius: 3, background: '#c9c3b5' }} />)}</div>
            </div>
            <motion.div style={{ position: 'absolute', right: 40, top: 20, width: 130, height: 90, borderRadius: '50%', background: 'white', filter: 'blur(22px)' }} animate={{ opacity: [0.75, 0.95, 0.75] }} transition={{ duration: 2.4, repeat: Infinity }} />
            <span className="pill" style={{ position: 'absolute', right: 18, bottom: 24, background: '#d6283b', color: '#fff' }}>Glare here</span>
          </div></St>
          {tips.map((t, i) => (
            <St i={3 + i} key={t} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '4px 0', fontSize: 16 }}>
              <span className="tick" style={{ animationDelay: `${300 + i * 120}ms` }}><Icon.check /></span>{t}
            </St>
          ))}
        </div>
      </div>
      <div className="cta">
        <Btn onClick={back}>Try again</Btn>
        <Link onClick={() => go('scan')}>Use a different ID</Link>
      </div>
    </div>
  )
}

/* 16 ─ Not yet, under 18 (Figma 976:135) */
export function NotYet() {
  const { s, back, toast } = useApp()
  const d = dobDate(s.dob)
  const on = d ? new Date(d.getFullYear() + 18, d.getMonth(), d.getDate()) : null
  const tooYoung = d ? ageOn(d) < 13 : false
  return (
    <div className="screen">
      <div className="main center" style={{ marginTop: -68 }}>
        <Charm name="cake" size={156} drop />
        <div className="textblock">
          <St i={1}><Headline parts={['Come back', '->', '\n', "when you're 18"]} /></St>
          <St i={2}><p className="sub">You need to be 18 to open a Charm account, so we can't let you in today.</p></St>
        </div>
        <div className="content" style={{ textAlign: 'left' }}>
          <St i={3}><div style={{ height: 96, borderRadius: 24, background: 'var(--yellow-tint)', display: 'flex', gap: 16, alignItems: 'center', padding: '0 16px' }}>
            <span className="tile" style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--surface)', color: '#fff' }}><Icon.cake /></span>
            <div><div style={{ fontSize: 14, fontWeight: 500, lineHeight: '18px', color: 'var(--yellow)' }}>You can join from</div><div className="title" style={{ fontSize: 24, lineHeight: '29px', marginTop: 2 }}>{on ? fmtDate(on) : '—'}</div></div>
          </div></St>
          <St i={4}><div className="card" style={{ height: 88, display: 'flex', gap: 12, alignItems: 'center', padding: '0 13px 0 11px', fontSize: 14, fontWeight: 500, lineHeight: 1.4 }}>
            <span className="tile" style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--black)', color: '#fff' }}><Icon.bin /></span>
            {tooYoung ? "We've deleted your details." : "We've deleted your details. If you want a reminder, we'll keep only your number."}
          </div></St>
        </div>
      </div>
      <div className="cta">
        {!tooYoung && <Btn onClick={() => on && toast(`We'll text you on ${fmtDate(on)}`)}>Text me that day</Btn>}
        <Link className="link reg" onClick={back}>Change my date of birth</Link>
      </div>
    </div>
  )
}

/* 18 ─ Checking by hand (Figma 976:225) */
export function Review() {
  const { reset } = useApp()
  const now = new Date()
  const t = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const steps = [
    { t: 'Sent for review', d: `Today, ${t(now)}`, s: 'done' },
    { t: 'Being checked', d: 'Now', s: 'now' },
    { t: 'Decision', d: `By tomorrow, ${t(now)}`, s: 'next' },
  ]
  return (
    <div className="screen">
      <div className="main">
        <div className="textblock">
          <St i={0}><h1 className="title">We need a person<br />to check this</h1></St>
          <St i={1}><p className="sub">Someone on our team will look at your ID. You'll hear back within 24 hours, usually way sooner.</p></St>
        </div>
        <div className="content">
          <St i={2}><div className="card" style={{ position: 'relative', height: 228 }}>
            {[53, 121].map(y => <span key={y} style={{ position: 'absolute', left: 32, top: y, width: 2, height: 40, background: 'var(--line)' }} />)}
            {steps.map((st, i) => (
              <div key={st.t} style={{ position: 'absolute', left: 19, right: 19, top: 25 + i * 68, display: 'flex', gap: 16 }}>
                {st.s === 'done' ? <span className="tick"><Icon.check /></span>
                  : st.s === 'now' ? <span style={{ width: 28, height: 28, borderRadius: 14, background: 'var(--yellow)', display: 'grid', placeItems: 'center', flex: 'none' }}><span style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--black)', animation: 'pulse 1.4s ease-in-out infinite' }} /></span>
                  : <span style={{ width: 28, height: 28, borderRadius: 14, background: 'var(--surface)', border: '2px solid var(--outline)', flex: 'none' }} />}
                <div style={{ marginTop: -2 }}><div style={{ fontSize: 17, lineHeight: '22px', fontWeight: st.s === 'next' ? 500 : 600, color: st.s === 'next' ? 'var(--text-2)' : '#fff' }}>{st.t}</div><div style={{ fontSize: 14, lineHeight: '18px', color: 'var(--text-2)', marginTop: 2 }}>{st.d}</div></div>
              </div>
            ))}
          </div></St>
          <St i={3}><div style={{ height: 64, borderRadius: 20, background: 'var(--yellow-tint)', padding: '12px 18px', fontSize: 14, fontWeight: 500, lineHeight: 1.4, color: '#f3f1ea' }}>You can close the app. Your goal is saved.</div></St>
        </div>
      </div>
      <div className="cta">
        <Btn onClick={reset}>Got it</Btn>
        <Link className="link reg" onClick={() => window.open('mailto:help@example.com')}>Message support</Link>
      </div>
    </div>
  )
}
