import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { ageOn, dobDate, fmtDate, money2, useApp, weekly } from '../store'
import { Btn, Charm, charmSrc, CountUp, EASE_OUT, Headline, Icon, Link, NumberEntry, St } from '../ui'

/* 10 ─ Face ID */
export function FaceId() {
  const { go } = useApp()
  const [scan, setScan] = useState<'off' | 'scan' | 'ok'>('off')
  const start = () => {
    setScan('scan')
    window.setTimeout(() => setScan('ok'), 1100)
    window.setTimeout(() => go('goal'), 1750)
  }
  return (
    <div className="screen">
      <div className="main center">
        <Charm name="padlock" size={180} drop style={{ marginTop: -14, marginBottom: -24 }} />
        <div className="textblock">
          <St i={1}><h1 className="title">Your face is<br />your password</h1></St>
          <St i={2}><p className="sub">Turn on Face ID so only you can open Charm. Nothing to remember.</p></St>
        </div>
        <St i={3} className="content"><div className="card note" style={{ padding: '16px 18px', textAlign: 'left', color: '#fff' }}>
          <span style={{ flex: 'none', marginTop: 1 }}><Icon.lock /></span>We'll never ask for your passcode or Face ID by text, email or phone.
        </div></St>
      </div>
      <div className="cta">
        <Btn onClick={start}>Turn on Face ID</Btn>
        <Btn kind="secondary" onClick={() => go('passcode')}>Use a passcode instead</Btn>
      </div>
      <AnimatePresence>
        {scan !== 'off' && (
          <motion.div className="overlay-faceid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            <motion.div className="faceid-card" initial={{ opacity: 0, transform: 'scale(0.92)' }} animate={{ opacity: 1, transform: 'scale(1)' }} transition={{ duration: 0.22, ease: EASE_OUT }}>
              <AnimatePresence mode="popLayout" initial={false}>
                {scan === 'scan' ? (
                  <motion.div key="s" exit={{ opacity: 0, filter: 'blur(3px)', transform: 'scale(0.9)' }} transition={{ duration: 0.18 }}
                    animate={{ opacity: [0.5, 1, 0.5] }} style={{ color: '#fff' }}>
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

/* 17 ─ Passcode, with weak-code rules and confirm */
const weakReason = (c: string) => {
  if (/^(\d)\1+$/.test(c)) return 'No repeats like 111111'
  const asc = '01234567890', desc = '09876543210'
  if (asc.includes(c) || desc.includes(c)) return 'No runs like 123456'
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
        <div className="content" style={{ gap: 18 }}>
          <div key={shake} className={shake ? 'shake' : ''} style={{ display: 'flex', gap: 22, paddingLeft: 6 }} aria-label={`${code.length} of 6 digits`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} style={{ width: 20, height: 20, borderRadius: 10, border: '2px solid #fff', background: i < code.length ? '#fff' : 'transparent', transition: 'background-color 100ms ease', transform: i < code.length ? 'scale(1)' : 'scale(0.9)' }} />
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {rules.map(r => <span key={r} className="pill" style={{ fontWeight: 500, color: err?.startsWith(r) ? 'var(--red)' : 'var(--text-2)', transition: 'color 160ms ease' }}>{r}</span>)}
          </div>
          <p className={`small ${err ? 'hint err' : ''}`} role="status">{err ?? "We'll never ask for your passcode. Not by text, email or phone."}</p>
        </div>
      </div>
      <NumberEntry value={code} max={6} onChange={setCode} />
    </div>
  )
}

/* 11 ─ Set your goal */
export function Goal() {
  const { s, set, go } = useApp()
  const wk = weekly(s.target, 0, s.by)
  return (
    <div className="screen">
      <div className="main">
        <div className="textblock">
          <St i={0}><Headline parts={['Set', 'your', { charm: s.intent === 'want' ? 'plane' : s.intent === 'payday' ? 'bolt' : s.intent === 'friends' ? 'heart' : 'pill' }, 'goal']} /></St>
          <St i={1}><p className="sub">We started it from what you picked. Change anything you like.</p></St>
        </div>
        <div className="content">
          <St i={2}><div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <Charm name={s.intent === 'want' ? 'plane' : s.intent === 'payday' ? 'bolt' : s.intent === 'friends' ? 'heart' : 'pill'} size={64} drop delay={0.2} />
              <div><div className="label">Goal name</div><div style={{ fontSize: 20, fontWeight: 500 }}>{s.goalName}</div></div>
            </div>
            <div style={{ height: 1, background: 'var(--line)', margin: '16px 0 14px' }} />
            <div className="label">Target</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '4px 0 14px' }}>
              <span className="title" style={{ fontSize: 52 }}><CountUp to={s.target} /></span>
              <span style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                {[-50, 50].map(d => (
                  <button key={d} className="chip" style={{ width: 44, padding: 0 }} aria-label={d < 0 ? 'Lower target' : 'Raise target'} onClick={() => set({ target: Math.max(50, s.target + d) })}>{d < 0 ? '−' : '+'}</button>
                ))}
              </span>
            </div>
            <div className="label" style={{ marginBottom: 8 }}>By</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {([['jun', '30 June'], ['may', '31 May']] as const).map(([k, l]) => (
                <button key={k} className={`chip ${s.by === k ? 'on' : ''}`} onClick={() => set({ by: k })}>{l}</button>
              ))}
              <button className="chip" onClick={() => set({ by: s.by === 'jun' ? 'may' : 'jun' })}>Pick date</button>
            </div>
          </div></St>
          <St i={3}><div className="card" style={{ background: 'var(--raised)', border: 0, padding: '18px 20px', display: 'flex', gap: 12, alignItems: 'center', fontWeight: 500, fontSize: 15 }}>
            <img src={charmSrc('star')} width={28} height={28} alt="" />
            <span>Save about <b style={{ color: 'var(--yellow)' }}><CountUp to={wk} duration={0.35} /></b> a week to get there.</span>
          </div></St>
        </div>
      </div>
      <div className="cta"><Btn onClick={() => go('move')}>Create my goal</Btn></div>
    </div>
  )
}

/* 12 ─ First move (optimistic) */
export function Move() {
  const { s, set, go } = useApp()
  const [other, setOther] = useState(false)
  const amounts = [1, 5, 10]
  const pay = () => { set({ paid: 'pending' }); go('unlocked') }
  return (
    <div className="screen">
      <div className="main" style={{ gap: 20 }}>
        <div className="textblock">
          <St i={0}><Headline parts={['Add', '->', s.goalName]} /></St>
          <St i={1}><p className="sub">Even £5 gets it moving. Any amount works.</p></St>
        </div>
        <St i={2}>
          {other ? (
            <div className="title" style={{ fontSize: 76, display: 'flex', alignItems: 'baseline' }}>£
              <input autoFocus inputMode="decimal" aria-label="Amount" value={s.amount || ''} placeholder="0" style={{ font: 'inherit', width: '100%' }}
                onChange={e => set({ amount: Math.min(5000, +e.target.value.replace(/[^\d.]/g, '') || 0) })} />
            </div>
          ) : (
            <div className="title" style={{ fontSize: 76, lineHeight: 1 }}><CountUp to={s.amount} duration={0.3} /></div>
          )}
        </St>
        <St i={3} className="content">
          <div style={{ display: 'flex', gap: 8 }}>
            {amounts.map(a => <button key={a} className={`chip ${!other && s.amount === a ? 'on' : ''}`} style={{ flex: 1 }} onClick={() => { setOther(false); set({ amount: a }) }}>£{a}</button>)}
            <button className={`chip ${other ? 'on' : ''}`} style={{ flex: 1.2 }} onClick={() => setOther(true)}>Other</button>
          </div>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px' }}>
            <span style={{ width: 40, height: 28, borderRadius: 6, background: 'var(--black)', position: 'relative' }}><span style={{ position: 'absolute', left: 6, bottom: 7, width: 14, height: 3, borderRadius: 2, background: 'var(--yellow)' }} /></span>
            <div><div style={{ fontWeight: 600 }}>Debit card •• 4021</div><div className="small" style={{ fontSize: 13 }}>Pay from</div></div>
            <button style={{ marginLeft: 'auto', fontWeight: 600 }}>Change</button>
          </div>
          <div className="card" style={{ padding: '4px 18px' }}>
            {[['You add', money2(s.amount)], ['Fee', '£0.00'], [`${s.goalName} gets`, money2(s.amount)]].map(([k, v], i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderTop: i ? '1px solid var(--line)' : 0, color: 'var(--text-2)' }}>
                <span>{k}</span><b style={{ color: '#fff', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{v}</b>
              </div>
            ))}
          </div>
        </St>
      </div>
      <div className="cta">
        <Btn disabled={!s.amount} onClick={pay}>Add {money2(s.amount).replace('.00', '')}</Btn>
        <Link onClick={() => { set({ paid: 'none' }); go('home') }}>Skip for now</Link>
      </div>
    </div>
  )
}

/* 13 ─ Charm unlocked: the payoff. The only bounce in the app. */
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
    <div className="screen" style={{ paddingTop: 8 }}>
      <div className="main center" style={{ gap: 6 }}>
        <motion.div animate={fail ? { transform: 'translateY(520px) rotate(28deg)', opacity: 0 } : {}} transition={{ duration: 0.7, ease: [0.55, 0, 0.9, 0.4] }}>
          <Charm name="star-render" size={300} drop delay={0.1} onLanded={() => setLanded(true)} style={{ width: 252, height: 330 }} />
        </motion.div>
        <AnimatePresence mode="wait" initial={false}>
          {!fail ? (
            <motion.div key="ok" className="textblock" style={{ gap: 6 }} exit={{ opacity: 0, filter: 'blur(4px)' }} transition={{ duration: 0.2 }}>
              <St i={4}><p className="serif" style={{ fontSize: 44, color: 'var(--yellow)', lineHeight: 1.05 }}>Charm unlocked</p></St>
              <St i={5}><h1 className="title">First {money2(s.amount).replace('.00', '')} saved</h1></St>
              <St i={6}><p className="small" style={{ fontSize: 15, marginTop: 10 }}>You're {pct}% of the way to {s.goalName}.<br />Charms mark every goal you hit.</p></St>
            </motion.div>
          ) : (
            <motion.div key="f" className="textblock" initial={{ opacity: 0, filter: 'blur(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 0.25, delay: 0.3 }}>
              <h1 className="title">That didn't go through</h1>
              <p className="sub">Your bank said no this time. Nothing was taken. Try again or use another card.</p>
            </motion.div>
          )}
        </AnimatePresence>
        {!fail && (
          <St i={7} className="slots" style={{ marginTop: 22 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={`slot ${i === 0 && landed ? 'filled' : ''}`} style={i === 0 && landed ? { background: 'var(--pink)' } : undefined}>
                {i === 0 && landed && (
                  <motion.img src={charmSrc('star')} width={40} height={40} alt="" initial={{ opacity: 0, transform: 'scale(0.6)' }} animate={{ opacity: 1, transform: 'scale(1)' }} transition={{ type: 'spring', duration: 0.5, bounce: 0.2 }} />
                )}
              </div>
            ))}
          </St>
        )}
      </div>
      <div className="cta">
        {!fail ? (<>
          <Btn onClick={() => { set({ charms: Math.max(1, s.charms) }); go('home') }}>Add to my keychain</Btn>
          <Btn kind="secondary" onClick={share}>Show my friends</Btn>
        </>) : (<>
          <Btn onClick={() => { set({ paid: 'none', failPayment: false }); back() }}>Try again</Btn>
          <Link onClick={() => { set({ paid: 'none' }); go('home') }}>Do it later</Link>
        </>)}
      </div>
    </div>
  )
}

/* 14 ─ Home: lands with the goal live, never empty */
export function Home() {
  const { s, set, toast } = useApp()
  const saved = s.paid === 'ok' || s.paid === 'pending' ? s.amount : 0
  const wk = weekly(s.target, saved, s.by)
  const name = s.name.trim() || 'Tobi'
  const [tab, setTab] = useState(0)
  return (
    <div className="screen" style={{ paddingTop: 24 }}>
      <div className="main" style={{ gap: 20 }}>
        <St i={0} style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ fontSize: 18, fontWeight: 600 }}>Hey, {name}</span>
          <span style={{ marginLeft: 'auto', width: 40, height: 40, borderRadius: 20, background: 'var(--pink)', display: 'grid', placeItems: 'center', fontWeight: 600 }}>{name[0].toUpperCase()}</span>
        </St>
        <St i={1}>
          <div className="label">Main balance</div>
          <div className="title" style={{ fontSize: 48, marginTop: 4 }}>£0.00</div>
          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            <button className="btn primary sm" onClick={() => toast('Add money isn’t part of this prototype')}>Add money</button>
            <button className="btn sm" style={{ background: 'var(--surface)' }} onClick={() => toast('Send isn’t part of this prototype')}>Send</button>
          </div>
        </St>
        <St i={2}><div className="card" style={{ padding: 18, position: 'relative' }}>
          <div style={{ position: 'absolute', right: 10, top: 2 }}><Charm name={s.intent === 'want' ? 'plane' : s.intent === 'payday' ? 'bolt' : s.intent === 'friends' ? 'heart' : 'pill'} size={84} /></div>
          <div style={{ fontWeight: 600 }}>{s.goalName}</div>
          <div className="title" style={{ fontSize: 30, color: 'var(--yellow)', margin: '6px 0 8px' }}><CountUp to={saved} duration={0.9} /> → £{s.target}</div>
          <div className="small" style={{ fontSize: 13 }}>{saved ? `£${wk} a week keeps you on track` : `Start with any amount. £${wk} a week gets you there.`}</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
            {Array.from({ length: 10 }).map((_, i) => (
              <span key={i} style={{ flex: 1, height: 10, borderRadius: 5, background: 'var(--line)', overflow: 'hidden' }}>
                {i === 0 && saved > 0 && <motion.span style={{ display: 'block', height: '100%', background: 'var(--yellow)', transformOrigin: 'left' }} initial={{ transform: 'scaleX(0)' }} animate={{ transform: 'scaleX(1)' }} transition={{ duration: 0.6, delay: 0.5, ease: EASE_OUT }} />}
              </span>
            ))}
          </div>
        </div></St>
        <St i={3}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}><span style={{ fontWeight: 600 }}>Your charms</span><span className="small">{s.charms} of 6</span></div>
          <div className="slots" style={{ justifyContent: 'space-between' }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={`slot ${i < s.charms ? 'filled' : ''}`} style={{ width: 50, height: 50 }}>
                {i < s.charms && <motion.div initial={{ opacity: 0, transform: 'scale(0.6) translateY(-12px)' }} animate={{ opacity: 1, transform: 'scale(1) translateY(0px)' }} transition={{ type: 'spring', duration: 0.5, bounce: 0.2, delay: 0.45 }}><Charm name="star" size={46} /></motion.div>}
              </div>
            ))}
          </div>
          {s.charms === 0 && <p className="small" style={{ marginTop: 8 }}>Your first charm unlocks when money moves into {s.goalName}.</p>}
        </St>
        <AnimatePresence initial={false}>
          {s.notify === 'ask' && (
            <motion.div key="n" exit={{ opacity: 0, transform: 'translateY(8px) scale(0.98)', transition: { duration: 0.18 } }}>
              <St i={4}><div className="card" style={{ background: 'var(--yellow)', border: 0, color: 'var(--black)', padding: 20, position: 'relative' }}>
                <div style={{ position: 'absolute', right: 8, top: 2 }}><Charm name="bolt" size={64} /></div>
                <div style={{ fontWeight: 600, fontSize: 17 }}>Heads-up on payday?</div>
                <p style={{ fontSize: 14, lineHeight: 1.45, margin: '8px 0 14px', maxWidth: 270 }}>We'll only ping you about money in, your goals and anything that looks off.</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn sm" style={{ background: 'var(--black)', color: '#fff' }} onClick={() => { set({ notify: 'on' }); toast("You're set. We'll ping you on payday.") }}>Turn on</button>
                  <button className="btn sm" style={{ border: '1.5px solid var(--black)' }} onClick={() => set({ notify: 'off' })}>Not now</button>
                </div>
              </div></St>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <nav className="tabbar">
        {['Home', 'Goals', 'Send', 'Me'].map((t, i) => (
          <button key={t} className={tab === i ? 'on' : ''} onClick={() => { setTab(i); if (i) toast(`${t} isn’t part of this prototype`) }} aria-current={tab === i}>
            {i === 0 ? <Icon.home on={tab === 0} /> : <Icon.circle />}{t}
          </button>
        ))}
      </nav>
    </div>
  )
}

/* 15 ─ ID unreadable */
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

/* 16 ─ Not yet (under 18) */
export function NotYet() {
  const { s, back, toast } = useApp()
  const d = dobDate(s.dob)
  const on = d ? new Date(d.getFullYear() + 18, d.getMonth(), d.getDate()) : null
  const tooYoung = d ? ageOn(d) < 13 : false
  return (
    <div className="screen">
      <div className="main center">
        <Charm name="cake" size={156} drop style={{ marginTop: 10, marginBottom: -10 }} />
        <div className="textblock">
          <St i={1}><Headline parts={['Come', 'back', '->', '\n', "when you're 18"]} /></St>
          <St i={2}><p className="sub">You need to be 18 to open a Charm account, so we can't let you in today.</p></St>
        </div>
        <div className="content" style={{ textAlign: 'left' }}>
          <St i={3}><div className="card" style={{ background: 'var(--yellow-tint)', border: 0, padding: 18, display: 'flex', gap: 14, alignItems: 'center' }}>
            <span className="tile" style={{ background: 'var(--black)', color: '#fff' }}><Icon.cake /></span>
            <div><div style={{ fontSize: 14, color: 'var(--yellow)' }}>You can join from</div><div className="title" style={{ fontSize: 24 }}>{on ? fmtDate(on) : '—'}</div></div>
          </div></St>
          <St i={4}><div className="card" style={{ padding: 18, display: 'flex', gap: 14, alignItems: 'center', fontSize: 14, lineHeight: 1.45 }}>
            <span className="tile" style={{ background: 'var(--black)', color: '#fff' }}><Icon.bin /></span>
            {tooYoung ? "We've deleted your details." : "We've deleted your details. If you want a reminder, we'll keep only your number."}
          </div></St>
        </div>
      </div>
      <div className="cta">
        {!tooYoung && <Btn onClick={() => on && toast(`We'll text you on ${fmtDate(on)}`)}>Text me that day</Btn>}
        <Link onClick={back}>Change my date of birth</Link>
      </div>
    </div>
  )
}

/* 18 ─ Checking by hand */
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
          <St i={2}><div className="card" style={{ padding: '20px 20px 8px' }}>
            {steps.map((st, i) => (
              <div key={st.t} style={{ display: 'flex', gap: 16, position: 'relative', paddingBottom: 20 }}>
                {i < 2 && <span style={{ position: 'absolute', left: 13, top: 30, bottom: 2, width: 2, background: 'var(--line)' }} />}
                {st.s === 'done' ? <span className="tick"><Icon.check /></span>
                  : st.s === 'now' ? <span style={{ width: 28, height: 28, borderRadius: 14, background: 'var(--yellow)', display: 'grid', placeItems: 'center', flex: 'none' }}><span className="dot pulse" style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--black)', animation: 'pulse 1.4s ease-in-out infinite' }} /></span>
                  : <span style={{ width: 28, height: 28, borderRadius: 14, border: '1.5px solid var(--line)', flex: 'none' }} />}
                <div><div style={{ fontWeight: 600, color: st.s === 'next' ? 'var(--text-2)' : '#fff' }}>{st.t}</div><div className="small" style={{ fontSize: 13 }}>{st.d}</div></div>
              </div>
            ))}
          </div></St>
          <St i={3}><div className="card" style={{ background: 'var(--yellow-tint)', border: 0, padding: '18px 20px', fontSize: 14, color: '#f3f1ea' }}>You can close the app. Your goal is saved.</div></St>
        </div>
      </div>
      <div className="cta">
        <Btn onClick={reset}>Got it</Btn>
        <Link onClick={() => window.open('mailto:help@example.com')}>Message support</Link>
      </div>
    </div>
  )
}
