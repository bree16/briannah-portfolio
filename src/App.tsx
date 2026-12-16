import { motion, AnimatePresence } from 'framer-motion'
import type { ReactNode } from 'react'
import { Fragment, useEffect, useRef, useState } from 'react'
import {
  ABOUT, ART, CERTS, CHATHP_DEMO, EXPERIENCE, PHOTO, SKILLS, WORK_TABS,
} from './content'
import type { Cert, WorkDoc } from './content'

type Mode = 'portfolio' | 'blended' | 'game'
const MODES: { key: Mode; label: string; hint: string }[] = [
  { key: 'portfolio', label: 'Portfolio', hint: 'Classic portfolio, no game elements' },
  { key: 'blended', label: 'Blended', hint: 'Portfolio with a few game touches' },
  { key: 'game', label: 'Game', hint: 'Full game menu style' },
]

const SECTIONS = [
  { id: 'about', p: 'About', g: 'Character', zh: '关于我' },
  { id: 'skills', p: 'Skills', g: 'Stats', zh: '技能' },
  { id: 'projects', p: 'Projects', g: 'Load Project', zh: '项目' },
  { id: 'experience', p: 'Experience', g: 'Quest Log', zh: '经历' },
  { id: 'resume', p: 'Résumé', g: 'Inventory', zh: '简历' },
  { id: 'works', p: 'Writing', g: 'Archives', zh: '作品' },
  { id: 'photography', p: 'Photography', g: 'Gallery', zh: '摄影' },
  { id: 'contact', p: 'Contact', g: 'Multiplayer', zh: '联系' },
] as const
type SectionId = (typeof SECTIONS)[number]['id']

/* ---------------- boot intro (kept from the original site) ---------------- */
const BOOT_LINES = [
  'ACCESS_TERMINAL v2.6',
  'Initializing secure session...',
  'Verifying credentials...',
  'Loading profile: B. GREENE',
  'Clearance level: VISITOR',
  'Awaiting authorization...',
]
const ACCESS_CODE = 'odu'

function BootSequence({ onDone }: { onDone: () => void }) {
  const [lineCount, setLineCount] = useState(0)
  const [phase, setPhase] = useState<'print' | 'prompt' | 'denied' | 'granted'>('print')
  const [code, setCode] = useState('')
  const [exiting, setExiting] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone()
      return
    }
    const timers: ReturnType<typeof setTimeout>[] = []
    BOOT_LINES.forEach((_, i) => timers.push(setTimeout(() => setLineCount(i + 1), 220 * i + 150)))
    const toPrompt = setTimeout(() => setPhase('prompt'), 220 * BOOT_LINES.length + 500)
    const skip = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExiting(true)
    }
    window.addEventListener('keydown', skip)
    return () => {
      timers.forEach(clearTimeout)
      clearTimeout(toPrompt)
      window.removeEventListener('keydown', skip)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (phase === 'prompt') inputRef.current?.focus()
  }, [phase])

  const submit = () => {
    if (code.trim().toLowerCase() === ACCESS_CODE) {
      setPhase('granted')
      setTimeout(() => setExiting(true), 750)
    } else {
      setPhase('denied')
      setCode('')
      setTimeout(() => setPhase('prompt'), 900)
    }
  }
  const showPrompt = phase !== 'print'

  return (
    <motion.div
      className="boot"
      initial={{ opacity: 1 }}
      animate={exiting ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.5 }}
      onAnimationComplete={() => exiting && onDone()}
    >
      <div className="boot-box">
        {BOOT_LINES.slice(0, lineCount).map((line, i) => (
          <p key={line} className={i === 0 ? 'boot-first' : ''}>{line}</p>
        ))}
        {phase === 'print' && <span className="boot-cursor" />}
        {showPrompt && (
          <div className="boot-prompt">
            <span>ENTER ACCESS CODE:</span>
            <input
              ref={inputRef}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              disabled={phase === 'granted'}
              autoComplete="off"
              spellCheck={false}
              aria-label="Access code"
            />
          </div>
        )}
        {phase === 'denied' && <p className="boot-denied">ACCESS DENIED. RETRY.</p>}
        {phase === 'granted' && <p className="boot-granted">Access granted. Loading portfolio...</p>}
        <button type="button" className="boot-hint boot-skip" onClick={() => setExiting(true)}>esc to skip, or tap here</button>
      </div>
    </motion.div>
  )
}

/* ---------------- small shared pieces ---------------- */
function Rise({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay }}
    >
      {children}
    </motion.div>
  )
}

function SectionHead({ id, mode, children }: { id: SectionId; mode: Mode; children?: ReactNode }) {
  const s = SECTIONS.find((x) => x.id === id)!
  return (
    <header className="sec-head">
      <h2>{mode === 'game' ? s.g : s.p}</h2>
      {mode !== 'game' && <span className="sec-zh" lang="zh-Hans">{s.zh}</span>}
      {children}
    </header>
  )
}

function Bar({ value, max = 10, label }: { value: number; max?: number; label?: string }) {
  return (
    <span className="bar" role="img" aria-label={label ?? `${value} of ${max}`}>
      <i style={{ width: `${(value / max) * 100}%` }} />
    </span>
  )
}

function ModeSwitch({ mode, setMode }: { mode: Mode; setMode: (m: Mode) => void }) {
  return (
    <div className="mode-switch" role="radiogroup" aria-label="Site style">
      {MODES.map((m) => (
        <button
          key={m.key}
          type="button"
          role="radio"
          aria-checked={mode === m.key}
          title={m.hint}
          className={mode === m.key ? 'on' : ''}
          onClick={() => setMode(m.key)}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}

/* ---------------- document viewer for the Writing / Archives section ---------------- */
function DocModal({ doc, onClose }: { doc: WorkDoc | null; onClose: () => void }) {
  return (
    <AnimatePresence>
      {doc && (
        <motion.div className="modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top">
              <div>
                <p className="modal-title">{doc.title}</p>
                <p className="modal-meta">{doc.meta}</p>
              </div>
              <a href={doc.file} download>Download</a>
              <button type="button" onClick={onClose} aria-label="Close">×</button>
            </div>
            <iframe
              title={doc.title}
              src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(`${window.location.origin}${doc.file}`)}`}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const thumbFor = (file: string) => `thumbs/${file.split('/').pop()!.replace(/\.[a-z]+$/i, '')}.jpg`

function DocItem({ d, open, kicker, className = 'lib-card' }: { d: WorkDoc; open: (d: WorkDoc) => void; kicker?: string; className?: string }) {
  const inner = (
    <>
      <span className="doc-fmt">{d.format}</span>
      {kicker && <span className="lib-kicker">{kicker}</span>}
      <span className="doc-title">{d.title}</span>
      <span className="doc-meta">{d.meta}{d.credit ? ` · ${d.credit}` : ''}</span>
      <span className="lib-open">{d.format === 'PDF' ? 'Open PDF ↗' : 'View document'}</span>
      <span className="lib-peek" aria-hidden="true"><img src={thumbFor(d.file)} alt="" loading="lazy" /></span>
    </>
  )
  return d.format === 'PDF' ? (
    <a className={className} href={d.file} target="_blank" rel="noopener noreferrer">{inner}</a>
  ) : (
    <button type="button" className={className} onClick={() => open(d)}>{inner}</button>
  )
}

function CertModal({ cert, onClose }: { cert: Cert | null; onClose: () => void }) {
  useEffect(() => {
    if (!cert) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [cert, onClose])
  return (
    <AnimatePresence>
      {cert && (
        <motion.div className="modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <div className="cert-box" role="dialog" aria-modal="true" aria-label={cert.name} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="cert-close" onClick={onClose} aria-label="Close">×</button>
            <img src={cert.img} alt={`${cert.name} certificate`} />
            <div className="cert-text">
              <h3>{cert.name}</h3>
              <p className="cert-meta">{cert.issuer} · {cert.date}</p>
              {cert.story.map((p, i) => <p key={i}>{p}</p>)}
              {cert.note && <p className="muted">{cert.note}</p>}
              <a href={cert.pdf} target="_blank" rel="noopener noreferrer" className="btn solid">Open the certificate (PDF)</a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------------- projects ---------------- */
type Project = {
  key: string
  name: string
  line: string
  body: string
  tags: string[]
  lv: number
  stats: [string, string][]
  art: string
  links: { label: string; href: string }[]
  embed?: { src: string; title: string; tall?: boolean; video?: boolean }
  badge?: string
}

const PROJECTS: Project[] = [
  {
    key: 'chathp',
    name: 'Chat HP',
    line: 'A health bar for your AI chats',
    body: 'A browser extension that scores oversight drift between human and AI on ChatGPT, Claude, and Gemini, and suggests a new chat when the score decreases. Step through a simulated chat below, switch themes in the popup, and watch the real scoring react.',
    tags: ['JavaScript', 'Chrome Extension', 'AI Safety', 'Privacy-first'],
    lv: 12,
    stats: [['Playtime', '3 weeks'], ['Loot', 'Live demo + source']],
    art: 'dreamstar.jpg',
    links: [
      { label: 'Open full demo', href: CHATHP_DEMO },
      { label: 'Source code', href: 'https://github.com/bree16/Chat-HP' },
    ],
    embed: { src: CHATHP_DEMO, title: 'Chat HP interactive demo', tall: true },
    badge: 'New',
  },
  {
    key: 'research',
    name: 'Oversight Drift Research',
    line: 'COVA CCI funded research, Fall 2026',
    body: "Mentor-guided research asking: when people rely on AI assistants for steps they do not understand, do the AI's warnings actually reach them? I built the Oversight Drift Calculator, a Python tool that walks ChatGPT through a novice building an automation, with real problems hidden in half the steps. ChatGPT warned on 62 of 63 problem prompts, but in 44% of replies the first line sounded like approval and the warning came after, which I call buried warnings.",
    tags: ['Python', 'OpenAI API', 'AI Safety', 'Research'],
    lv: 11,
    stats: [['Finding', '44% buried warnings'], ['Shown at', 'Dec 2026 Showcase']],
    art: 'fog.jpg',
    links: [
      { label: 'Read the paper', href: '/works/greene-cova-cci-research-paper.pdf' },
      { label: 'Calculator code', href: 'https://github.com/bree16/Oversight-Drift-Calc' },
    ],
  },
  {
    key: 'housing',
    name: 'Newport News Housing Hub',
    line: 'Civic web app, Teamship Hampton Roads',
    body: 'A full interactive web app for the City of Newport News covering affordable housing, homeownership programs, and neighborhood resources, including an affordability calculator, a neighborhood explorer, and a gamified homeownership simulator. Independently designed and built during the Teamship Hampton Roads internship.',
    tags: ['React', 'TypeScript', 'Framer Motion', 'Leaflet'],
    lv: 10,
    stats: [['Party', '4 players'], ['Loot', 'Live site']],
    art: 'wasteland.jpg',
    links: [
      { label: 'Launch live site', href: 'https://breecityportal.vercel.app' },
      { label: 'Source code', href: 'https://github.com/bree16/City-Portal' },
    ],
    embed: { src: 'https://breecityportal.vercel.app', title: 'Newport News Housing Hub live preview' },
  },
  {
    key: 'gencyber',
    name: 'GenCyber VR Awareness Game',
    line: 'Built in under two days',
    body: "Independently designed and built a virtual reality cyber-awareness learning game in under two days, using Oculus and Unreal Engine 5. Awarded the Scholar Award, the camp's highest honor.",
    tags: ['Unreal Engine 5', 'Oculus', 'VR'],
    lv: 8,
    stats: [['Playtime', '2 days'], ['Trophy', 'Scholar Award']],
    art: 'goldlands.jpg',
    links: [],
    embed: { src: 'https://www.youtube.com/embed/lWN6RjahD1M', title: 'GenCyber VR Cyber Awareness Game walkthrough', video: true },
    badge: 'Award',
  },
]

function ProjectBlock({ p, mode, index }: { p: Project; mode: Mode; index: number }) {
  const [open, setOpen] = useState(mode !== 'game' || index === 0)
  useEffect(() => setOpen(mode !== 'game' || index === 0), [mode, index])

  if (mode === 'game') {
    return (
      <Rise className={`slot ${open ? 'open' : ''}`}>
        <button type="button" className="slot-row" onClick={() => setOpen(!open)} aria-expanded={open}>
          <span className="slot-thumb" style={{ backgroundImage: `url(${ART}${p.art})` }} />
          <span className="slot-main">
            <span className="slot-no">Save {String(index + 1).padStart(2, '0')}{p.badge ? ` · ${p.badge}` : ''}</span>
            <span className="slot-name">{p.name}</span>
            <span className="slot-line">{p.line}</span>
          </span>
          <span className="slot-meta">
            <span>LV <b>{p.lv}</b></span>
            {p.stats.map(([k, v]) => <span key={k}>{k} <b>{v}</b></span>)}
            <span className="slot-go">{open ? '▼ Close' : '▶ Load'}</span>
          </span>
        </button>
        {open && <ProjectDetail p={p} />}
      </Rise>
    )
  }

  return (
    <Rise className={`proj ${index % 2 ? 'flip' : ''}`}>
      <div className="proj-text">
        <div className="proj-top">
          <h3>{p.name}</h3>
          {mode === 'blended' && <img src="/badge-hex.png" alt={`LV ${p.lv}`} className="lv-chip" />}
          {mode === 'blended' && p.badge && <span className="ach-chip">{p.badge === 'Award' ? 'Achievement unlocked' : 'New build'}</span>}
        </div>
        <p className="proj-line">{p.line}</p>
        <p className="proj-body">{p.body}</p>
        <p className="proj-tags">{p.tags.join(' / ')}</p>
        {mode === 'blended' && (
          <p className="proj-stats">{p.stats.map(([k, v]) => <span key={k}>{k}: <b>{v}</b></span>)}</p>
        )}
        <div className="proj-links">
          {p.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label} →</a>
          ))}
        </div>
      </div>
      <ProjectMedia p={p} />
    </Rise>
  )
}

function ProjectMedia({ p }: { p: Project }) {
  if (!p.embed) {
    return (
      <div className="proj-media art" style={{ backgroundImage: `url(${ART}${p.art})` }}>
        <span className="big-stat">44%</span>
        <span className="big-stat-cap">of ChatGPT's warnings came after a "Yes!"</span>
      </div>
    )
  }
  return (
    <div className={`proj-media ${p.embed.tall ? 'tall' : ''} ${p.embed.video ? 'video' : ''}`}>
      <iframe
        src={p.embed.src}
        title={p.embed.title}
        loading="lazy"
        allow={p.embed.video ? 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture' : undefined}
        allowFullScreen={p.embed.video}
      />
    </div>
  )
}

function ProjectDetail({ p }: { p: Project }) {
  return (
    <div className="slot-detail">
      <div className="slot-text">
        <p>{p.body}</p>
        <p className="proj-tags">{p.tags.join(' / ')}</p>
        <div className="proj-links">
          {p.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label} →</a>
          ))}
        </div>
      </div>
      <ProjectMedia p={p} />
    </div>
  )
}

/* ---------------- page ---------------- */
export default function App() {
  const [booted, setBooted] = useState(false)
  const [mode, setModeState] = useState<Mode>(() => {
    try {
      const m = localStorage.getItem('site-mode') as Mode | null
      if (m === 'portfolio' || m === 'blended' || m === 'game') return m
    } catch { /* storage unavailable */ }
    return 'blended'
  })
  const setMode = (m: Mode) => {
    setModeState(m)
    try { localStorage.setItem('site-mode', m) } catch { /* storage unavailable */ }
  }
  const [tab, setTab] = useState<(typeof WORK_TABS)[number]['key']>('papers')
  const activeTab = WORK_TABS.find((t) => t.key === tab) ?? WORK_TABS[0]
  const [doc, setDoc] = useState<WorkDoc | null>(null)
  const [q, setQ] = useState('')
  const featured = tab === 'papers' ? activeTab.docs[0] : undefined
  const results = (() => {
    const needle = q.trim().toLowerCase()
    if (!needle) return activeTab.docs.filter((d) => d !== featured).map((d) => ({ ...d, tabLabel: activeTab.label }))
    return WORK_TABS.flatMap((t) => t.docs.map((d) => ({ ...d, tabLabel: t.label })))
      .filter((d) => `${d.title} ${d.meta} ${d.format}`.toLowerCase().includes(needle))
  })()
  const xpYears = EXPERIENCE.reduce<[string, typeof EXPERIENCE][]>((acc, e) => {
    const y = e.time.match(/\d{4}/)?.[0] ?? ''
    const last = acc[acc.length - 1]
    if (last && last[0] === y) last[1].push(e)
    else acc.push([y, [e]])
    return acc
  }, [])
  const [cert, setCert] = useState<Cert | null>(null)
  const game = mode === 'game'

  useEffect(() => {
    document.documentElement.dataset.mode = mode
  }, [mode])

  return (
    <div className="site" data-mode={mode}>
      <AnimatePresence>{!booted && <BootSequence onDone={() => setBooted(true)} />}</AnimatePresence>

      <nav className="topbar">
        <a href="#top" className="brand">Briannah Greene</a>
        <div className="toplinks">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`}>{game ? s.g : s.p}</a>
          ))}
        </div>
        {mode !== 'portfolio' && (
          <span className="hp" title="Health bar, borrowed from my Chat HP extension">
            HP <Bar value={94} max={100} label="HP 94 of 100" />
          </span>
        )}
        <ModeSwitch mode={mode} setMode={setMode} />
      </nav>

      {/* ---------- HERO ---------- */}
      {game ? (
        <section id="top" className="title-screen" style={{ backgroundImage: `url(${ART}dreamstar.jpg)` }}>
          <div className="title-shade" />
          <div className="title-left">
            <h1 className="game-logo">Briannah<br />Greene</h1>
            <p className="game-sub">Cybersecurity · ODU · Class of 2027</p>
            <ul className="game-menu">
              <li><a href="#projects" className="on">Continue <small>Chat HP, my latest build</small></a></li>
              <li><a href="#about">New Game <small>who I am</small></a></li>
              <li><a href="#projects">Load Project</a></li>
              <li><a href="#works">Archives</a></li>
              <li><a href="#contact">Multiplayer <small>get in touch</small></a></li>
            </ul>
          </div>
          <aside className="char-card">
            <div className="char-top">
              <img src={PHOTO} alt="Briannah Greene" />
              <div>
                <p className="char-class">LV 21 · Analyst</p>
                <p className="char-name">Sable</p>
              </div>
            </div>
            <p className="char-label">HP</p>
            <Bar value={94} max={100} />
            <p className="char-label">XP toward Security+</p>
            <Bar value={6} max={10} />
            <dl>
              <dt>GPA</dt><dd>3.94</dd>
              <dt>Languages</dt><dd lang="mul">EN · 中文 · 한국어</dd>
              <dt>Bosses beaten</dt><dd>GenCyber · AWS ReachBack</dd>
              <dt>Main quest</dt><dd>Federal cyber</dd>
            </dl>
          </aside>
        </section>
      ) : (
        <section id="top" className="cover">
          <div className="cover-left">
            <p className="cover-issue"><span>Old Dominion University</span><span>Cybersecurity</span><span>Virginia Beach</span></p>
            <h1 className="cover-name"><span>Briannah</span><span>Greene</span></h1>
            {mode === 'blended' && <p className="cover-lv">LV 21 · Analyst · Digital forensics build</p>}
            <p className="cover-dek">
              I research when users fall into oversight drift while using AI, and I've built tools like Chat HP to help non-technical users keep track of when their chat drifts at any point in the conversation. I aspire to work in the federal government, and on a community level, to teach language and technology as one dualistic subject instead of separate majors.
              Most programs only offer tech, arts, or language on their own, and I want to combine them into a new baseline major.

            </p>
            <div className="cover-cta">
              <a href="#projects" className="btn solid">See my work</a>
              <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="btn">Résumé PDF</a>
            </div>
          </div>
          <div className="cover-photo">
            <img src={PHOTO} alt="Briannah Greene" />
            <blockquote>“44% of ChatGPT’s warnings came after a ‘Yes!’”<cite>From my COVA CCI research</cite></blockquote>
          </div>
          <div className="cover-zh" lang="zh-Hans" aria-hidden="true">网络安全</div>
        </section>
      )}

      {/* ---------- ABOUT ---------- */}
      <section id="about" className="sec about">
        <SectionHead id="about" mode={mode} />
        <div className="about-grid">
          <Rise className="about-text">
            {ABOUT.map((p, i) => <p key={i}>{p}</p>)}
          </Rise>
          <Rise delay={0.1} className="about-photo">
            <img src={PHOTO} alt="Briannah Greene at her Grossmont College graduation" />
            <p className="photo-cap">Grossmont College, Class of 2026</p>
          </Rise>
        </div>
      </section>

      {/* ---------- SKILLS ---------- */}
      <section id="skills" className="sec skills">
        <SectionHead id="skills" mode={mode} />
        {game ? (
        <div className="skills-grid">
          {SKILLS.map((g, i) => (
            <Rise key={g.title} delay={i * 0.05} className="skill">
              <div className="skill-top">
                <h3>{g.title}</h3>
                {<span className="skill-lv">LV {g.level}</span>}
              </div>
              {<Bar value={g.level} label={`${g.title} level ${g.level} of 10`} />}
              <p>{g.items.join(' · ')}</p>
            </Rise>
          ))}
        </div>
        ) : (
        <dl className="spec">
          {SKILLS.map((g, i) => (
            <Rise key={g.title} delay={i * 0.04} className="spec-row">
              <dt>{g.title}</dt>
              <dd>
                <p className="spec-items">{g.items.join(', ')}</p>
                {g.usedIn.length > 0 && (
                  <p className="spec-used">Used in: {g.usedIn.map((u, j) => (
                    <Fragment key={u.label}>{j > 0 && ' · '}<a href={u.href}>{u.label}</a></Fragment>
                  ))}</p>
                )}
              </dd>
            </Rise>
          ))}
        </dl>
        )}
        <Rise className="honors">
          <h3>{game ? 'Achievements' : 'Honors & certificates'}</h3>
          <div className="wall">
            {CERTS.map((c, i) => (
              <button key={c.key} type="button" className={`pin pin-${i}`} onClick={() => setCert(c)} aria-label={`Open ${c.name}`}>
                <img src={c.img} alt={`${c.name} certificate`} loading="lazy" />
                <span className="pin-name">{c.name}</span>
                <span className="pin-meta">{c.issuer.replace(/ \(.*\)$/, '')} · {c.date.match(/\d{4}/)?.[0]}</span>
              </button>
            ))}
            <div className="wall-note">
              <p>
                Also: Microsoft Cybersecurity Grant (2023), Virtual NSLI-Y Korean Scholarship from the U.S. Department of State (2022),
                STEM Promise Scholar, and Horatio Alger Scholarship recipient. Currently working toward CompTIA Security+.
              </p>
              <a href="#works" onClick={() => setTab('certifications')}>See all certificates →</a>
            </div>
          </div>
        </Rise>
      </section>

      {/* ---------- PROJECTS ---------- */}
      <section id="projects" className="sec projects" style={game ? { backgroundImage: `url(${ART}goldlands.jpg)` } : undefined}>
        <SectionHead id="projects" mode={mode} />
        <div className={game ? 'slots' : 'proj-list'}>
          {PROJECTS.map((p, i) => (
            <Fragment key={p.key}>
              {!game && i > 0 && <div className="orn-rule" aria-hidden="true"><span /></div>}
              <ProjectBlock p={p} mode={mode} index={i} />
            </Fragment>
          ))}
        </div>
      </section>

      {/* ---------- EXPERIENCE ---------- */}
      <section id="experience" className="sec experience">
        <SectionHead id="experience" mode={mode} />
        {!game ? (
          <div className="xp-years">
            {xpYears.map(([year, items]) => (
              <Rise key={year} className="xp-year">
                <div className="xp-yr" aria-hidden="true">{year}</div>
                <ol>
                  {items.map((e) => (
                    <li key={e.title}>
                      <span className="xp-cat">{e.cat}</span>
                      <h3>{e.title}</h3>
                      <p className="xp-org">{e.org} · {e.time}</p>
                      <p>{e.desc}</p>
                    </li>
                  ))}
                </ol>
              </Rise>
            ))}
          </div>
        ) : (
        <ol className="xp-list">
          {EXPERIENCE.map((e, i) => (
            <Rise key={e.title} delay={i * 0.04}>
              <li>
                <span className="xp-time">{game ? `Quest ${EXPERIENCE.length - i}` : e.time}</span>
                <div>
                  <h3>{e.title}</h3>
                  <p className="xp-org">{e.org}{game ? ` · ${e.time}` : ''}</p>
                  <p>{e.desc}</p>
                </div>
              </li>
            </Rise>
          ))}
        </ol>
        )}
      </section>

      {/* ---------- RESUME ---------- */}
      <section id="resume" className="sec resume">
        <SectionHead id="resume" mode={mode} />
        <div className="resume-grid">
          <Rise className="edu">
            <h3>B.S. Cybersecurity</h3>
            <p>Old Dominion University · Expected May 2027</p>
            <p className="muted">Minor in Mandarin Chinese · 3.94 GPA · Senior standing</p>
          </Rise>
          <Rise delay={0.05} className="edu">
            <h3>A.S. Computer Science</h3>
            <p>Grossmont College · Completed June 2026</p>
            <p className="muted">Natural Science &amp; Math · STEM Promise Scholar</p>
          </Rise>
          <Rise delay={0.1} className="edu dl">
            <h3>{game ? 'Full stat sheet' : 'The full résumé'}</h3>
            <p className="muted">Two pages: research, experience, honors, and leadership.</p>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="btn solid">Download PDF</a>
          </Rise>
        </div>
      </section>

      {/* ---------- WORKS ---------- */}
      <section id="works" className="sec works">
        <SectionHead id="works" mode={mode}>
          <p className="sec-note">Papers, presentations, recommendation materials, syllabi, and certificates. Click any item to open it.</p>
        </SectionHead>
        <div className="tabs" role="tablist">
          {WORK_TABS.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={t.key === tab} className={t.key === tab ? 'on' : ''} onClick={() => { setTab(t.key); setQ('') }}>
              {game ? t.game : t.label} <small>{t.docs.length}</small>
            </button>
          ))}
        </div>
        <div className="lib-search">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search papers and documents" aria-label="Search all documents" />
          {q && <span className="lib-count">{results.length} {results.length === 1 ? 'match' : 'matches'} across all tabs</span>}
        </div>
        {!q && featured && (
          <DocItem d={featured} open={setDoc} className="lib-feature" kicker={`Featured research · ${featured.meta.match(/[A-Z][a-z]{2} \d{4}$/)?.[0] ?? ''}`} />
        )}
        <ul className="lib">
          {results.map((d) => (
            <li key={d.file}><DocItem d={d} open={setDoc} kicker={q ? d.tabLabel : undefined} /></li>
          ))}
          {results.length === 0 && <li className="lib-empty">No documents match “{q}”.</li>}
        </ul>
      </section>
      <DocModal doc={doc} onClose={() => setDoc(null)} />
      <CertModal cert={cert} onClose={() => setCert(null)} />

      {/* ---------- PHOTOGRAPHY ---------- */}
      <section id="photography" className="sec photo">
        <SectionHead id="photography" mode={mode} />
        <Rise className="photo-card">
          <p>
            Outside of security work, I shoot and edit my own photography under YAS Entertainment.
            The full gallery lives on ViewBug.
          </p>
          <a href="https://www.viewbug.com/member/yasentertainmentonlinenews" target="_blank" rel="noopener noreferrer" className="btn solid">
            Visit the gallery
          </a>
        </Rise>
      </section>

      {/* ---------- CONTACT ---------- */}
      <section id="contact" className="sec contact">
        <SectionHead id="contact" mode={mode} />
        <Rise className="contact-body">
          <p className="contact-big">
            {game ? 'Press start to team up.' : 'Open to internships, research collaborations, and conversations about security.'}
          </p>
          <div className="contact-links">
            <a href="mailto:bgree045@odu.edu" className="btn solid">bgree045@odu.edu</a>
            <a href="https://www.linkedin.com/in/briannah-greene-725197169" target="_blank" rel="noopener noreferrer" className="btn">LinkedIn</a>
            <a href="https://github.com/bree16" target="_blank" rel="noopener noreferrer" className="btn">GitHub</a>
          </div>
        </Rise>
      </section>

      <footer className="foot">
        Designed and built by Briannah Greene · Virginia Beach · {new Date().getFullYear()}
      </footer>
    </div>
  )
}
