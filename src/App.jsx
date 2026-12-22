import { useEffect, useRef, useState } from 'react'
import { profile, heroStack, ledger, about, experience, projects, moreWork, skills, education, sections } from './data.js'
import { useReveal, useActiveSection, useCountUp, usePointerFx } from './motion.js'
import { CloudIdeDiagram, StreamJamDiagram } from './diagrams.jsx'
import { evidenceFor, skillName } from './evidence.js'

const sectionIds = sections.map(([id]) => id)
const BUILD_YEAR = import.meta.env.BUILD_YEAR
const diagrams = { 'cloud-ide': CloudIdeDiagram, streamjam: StreamJamDiagram }

const paths = {
  arrow: 'M5 12h14M13 6l6 6-6 6',
  ne: 'M7 17L17 7M8 7h9v9',
  down: 'M12 4v12m-6-6l6 6 6-6M5 20h14',
  copy: 'M9 9h10v10H9zM5 15V5h10',
  github: 'M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21',
  linkedin: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
}
const Icon = ({ name, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
)

const Ext = ({ href, children, ...rest }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
)

const Tags = ({ items, label = 'Tech stack' }) => (
  <ul className="tags" aria-label={label}>{items.map((t) => <li key={t}>{t}</li>)}</ul>
)

const SectionHead = ({ n, title, id }) => (
  <header className="section-head" data-reveal>
    <span className="mono">{n}</span>
    <h2 id={id}>{title}</h2>
  </header>
)

function Nav() {
  const active = useActiveSection(sectionIds)
  const [open, setOpen] = useState(false)
  const firstLink = useRef(null)
  const toggle = useRef(null)

  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    // Content behind the full-screen menu must not take focus or be read out.
    for (const id of ['main', 'footer']) {
      const el = document.getElementById(id)
      if (el) el.inert = open
    }
    if (!open) return
    firstLink.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); toggle.current?.focus() }
    }
    const wide = window.matchMedia('(min-width: 900px)')
    const onWide = () => wide.matches && setOpen(false) // the menu is not rendered on desktop
    window.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      window.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  const links = (isMenu) => sections.map(([id, label], i) => (
    <a
      key={id}
      href={`#${id}`}
      ref={isMenu && i === 0 ? firstLink : undefined}
      aria-current={active === id ? 'true' : undefined}
      onClick={isMenu ? () => {
        setOpen(false)
        // the clicked link is about to become inert; hand focus to the section it opens
        requestAnimationFrame(() => {
          const target = document.getElementById(id)
          target?.setAttribute('tabindex', '-1')
          target?.focus({ preventScroll: true })
        })
      } : undefined}
      style={isMenu ? { '--i': i } : undefined}
    >
      {isMenu && <span className="mono">0{i + 1}</span>}{label}
    </a>
  ))

  return (
    <>
    <header className="nav">
      <div className="wrap nav-inner">
        <a href="#top" className="brand">AKJ<span aria-hidden="true">/</span><span className="sr-only"> Ankit Kumar Jha, back to top</span></a>
        <nav className="nav-links" aria-label="Sections">{links(false)}</nav>
        <a className="btn btn-sm" href={profile.resume} download>Résumé <Icon name="down" size={15} /></a>
        <button
          ref={toggle}
          className="menu-btn"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          <span className="burger" aria-hidden="true" />
        </button>
      </div>
    </header>
    {/* outside <header>: its backdrop-filter would become the containing block of this fixed panel */}
    <nav id="menu" className="menu" aria-label="Menu" inert={!open} data-open={open}>
        {links(true)}
        <div className="menu-foot">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>
      </nav>
    </>
  )
}

function Stat({ item }) {
  const [ref, n] = useCountUp(item.value)
  return (
    <div className="stat">
      <dt>
        <span ref={ref} className="stat-num">{n.toLocaleString('en-IN')}{item.suffix}</span>
      </dt>
      <dd>{item.label}<small>{item.note}</small></dd>
    </div>
  )
}

function Hero() {
  return (
    <section id="top" className="hero">
      <div className="wrap">
        <p className="kicker anim" style={{ '--i': 0 }}>
          <span className="pulse" aria-hidden="true" />{profile.availability} · {profile.location}
        </p>
        <h1 className="display" aria-label={profile.name}>
          <span className="line" aria-hidden="true"><span className="word" style={{ '--i': 1 }}>{profile.first}</span></span>
          <span className="line line-2" aria-hidden="true">
            <span className="word" style={{ '--i': 2 }}>Kumar</span>{' '}
            <span className="word" style={{ '--i': 3 }}>Jha</span>
          </span>
        </h1>
        <div className="hero-sub">
          <div>
            <p className="hero-role anim" style={{ '--i': 4 }}>{profile.role}</p>
            <p className="hero-statement anim" style={{ '--i': 5 }}>{profile.statement}</p>
          </div>
          <div className="anim" style={{ '--i': 6 }}>
            <div className="cta">
              <a className="btn btn-primary" href="#projects" data-magnetic>View projects <Icon name="arrow" /></a>
              <a className="btn" href={profile.resume} download data-magnetic>Download résumé <Icon name="down" /></a>
              <a className="btn btn-ghost hide-sm" href="#contact" data-magnetic>Contact</a>
              <span className="socials">
                <Ext className="icon-btn" href={profile.github} aria-label="GitHub profile"><Icon name="github" /></Ext>
                <Ext className="icon-btn" href={profile.linkedin} aria-label="LinkedIn profile"><Icon name="linkedin" /></Ext>
              </span>
            </div>
            <ul className="hero-stack" aria-label="Core technologies">
              {heroStack.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </div>
        <section className="ledger anim" style={{ '--i': 7 }} aria-labelledby="ledger-title">
          <div className="ledger-head">
            <h2 id="ledger-title" className="mono"><span aria-hidden="true">// </span>shipped so far</h2>
            <p className="mono">As of Dec 2026</p>
          </div>
          <dl>{ledger.map((s) => <Stat key={s.label} item={s} />)}</dl>
        </section>
      </div>
    </section>
  )
}

function About() {
  return (
    <section className="wrap section" id="about" aria-labelledby="about-title">
      <SectionHead n="01" title="About" id="about-title" />
      <div className="about-grid">
        <div>
          <p className="lead" data-reveal>
            {about.lead.map((part, i) => (typeof part === 'string' ? part : <em key={i}>{part.em}</em>))}
          </p>
          <p className="muted body-lg" data-reveal>{about.body}</p>
        </div>
        <ol className="principles">
          {about.principles.map((p, i) => (
            <li key={p.title} data-reveal style={{ '--d': `${i * 90}ms` }}>
              <span className="mono">0{i + 1}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Job({ job }) {
  const body = useRef(null)
  const [allOpen, setAllOpen] = useState(false)
  const sync = () => setAllOpen([...body.current.querySelectorAll('details')].every((d) => d.open))
  const toggleAll = () => {
    body.current.querySelectorAll('details').forEach((d) => { d.open = !allOpen })
    setAllOpen(!allOpen)
  }
  const n = job.chapters?.length
  return (
    <article className="job" id={job.id}>
      <header className="job-meta" data-reveal>
        <p className="mono">{job.period}</p>
        <h3 className="job-company">{job.company}</h3>
        <p className="job-role">{job.role}</p>
        <p className="muted">{job.legal} · {job.location}</p>
        <ul className="facts">{job.facts.map((f) => <li key={f}>{f}</li>)}</ul>
      </header>
      <div className="job-body" ref={body}>
        <p className="body-lg" data-reveal>{job.blurb}</p>
        {job.points && (
          <ul className="bullets" data-reveal>{job.points.map((p) => <li key={p}>{p}</li>)}</ul>
        )}
        {n > 0 && (
          <div className="chapters-bar" data-reveal>
            <p className="muted">{n} case studies. Each starts with what changed in plain words; open one for the engineering detail.</p>
            <button type="button" className="btn btn-sm" onClick={toggleAll} aria-pressed={allOpen}>
              {allOpen ? 'Collapse all' : 'Expand all'}
            </button>
          </div>
        )}
        {job.chapters?.map((c, i) => (
          <section className="chapter" key={c.id} id={c.id} aria-labelledby={`${c.id}-t`} data-reveal>
            <div className="chapter-head">
              <span className="mono">{String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
              <h4 id={`${c.id}-t`}>{c.title}{c.status && <span className="status">{c.status}</span>}</h4>
              <p className="in-short"><span className="mono">In short</span>{c.inShort}</p>
              <Tags items={c.stack} />
            </div>
            <details className="case" open={i === 0} onToggle={sync}>
              <summary>
                <span className="when-closed">Read the full case study</span>
                <span className="when-open">Hide the details</span>
                <span className="plus" aria-hidden="true" />
              </summary>
              <dl className="chapter-body">
                <dt>The problem</dt>
                <dd>{c.problem}</dd>
                <dt>What I built</dt>
                <dd><ul className="bullets">{c.built.map((b) => <li key={b}>{b}</li>)}</ul></dd>
                <dt>The result</dt>
                <dd className="result">{c.result}</dd>
              </dl>
            </details>
          </section>
        ))}
      </div>
    </article>
  )
}

// Skills double as an index: a skill with evidence opens a panel linking to where it was used.
function Skills() {
  const [open, setOpen] = useState(null) // `${group}|${name}`
  return (
    <div className="skill-rows">
      <p className="skills-hint muted" data-reveal>
        <span className="dot" aria-hidden="true" />Click a highlighted skill to see exactly where I used it.
      </p>
      {skills.map((s, i) => {
        const current = s.items.find((it) => open === `${s.group}|${skillName(it)}`)
        const panelId = `skill-panel-${i}`
        return (
          <div className="skill-row" key={s.group} data-reveal style={{ '--d': `${i * 60}ms` }}>
            <h3 className="mono">{s.group}</h3>
            <div>
              <ul>
                {s.items.map((it) => {
                  const name = skillName(it)
                  const id = `${s.group}|${name}`
                  if (!evidenceFor(it).length) return <li key={name}>{name}</li>
                  return (
                    <li key={name}>
                      <button
                        type="button"
                        className="skill-btn"
                        aria-expanded={open === id}
                        aria-controls={panelId}
                        onClick={() => setOpen(open === id ? null : id)}
                      >
                        {name}
                      </button>
                    </li>
                  )
                })}
              </ul>
              <div id={panelId} className="skill-panel" hidden={!current}>
                {current && (
                  <>
                    <p className="mono">Where I used {skillName(current)}</p>
                    <ul>
                      {evidenceFor(current).map((pl) => (
                        <li key={pl.id}><a className="link-arrow" href={`#${pl.id}`} onClick={() => { const d = document.querySelector(`#${pl.id} details`); if (d) d.open = true }}>{pl.label} <Icon name="arrow" size={15} /></a></li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Project({ p, i }) {
  const Diagram = diagrams[p.diagram]
  return (
    <article className={`project${i % 2 ? ' project-flip' : ''}`} id={p.id} aria-labelledby={`p-${p.id}`}>
      <div className="project-info" data-reveal>
        <p className="project-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</p>
        <p className="metric">{p.metric}</p>
        <h3 id={`p-${p.id}`}>{p.name}</h3>
        <p className="kicker-sm">{p.kicker}</p>
        <dl className="project-dl">
          <dt>Problem</dt><dd>{p.problem}</dd>
          <dt>My role</dt><dd>{p.contribution}</dd>
        </dl>
        <ul className="bullets">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
        <Tags items={p.stack} />
        <div className="project-links">
          {p.live && <Ext className="link-arrow" href={p.live}>Live demo <Icon name="ne" size={16} /><span className="sr-only"> of {p.name}</span></Ext>}
          <Ext className="link-arrow" href={p.github}>Source code <Icon name="ne" size={16} /><span className="sr-only"> of {p.name}</span></Ext>
        </div>
      </div>
      <div className="project-media" data-reveal style={{ '--d': '120ms' }}>
        {p.shot && (
          <div className="frame" data-spot>
            <div className="frame-bar" aria-hidden="true"><i /><i /><i /><span>{p.shot.label ?? p.live?.replace('https://', '')}</span></div>
            <div className="frame-img">
              <img src={p.shot.src} alt={p.shot.alt} width={p.shot.w} height={p.shot.h} loading="lazy" decoding="async" />
            </div>
          </div>
        )}
        {Diagram && <Diagram />}
      </div>
    </article>
  )
}

function Contact() {
  const [status, setStatus] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setStatus('Email copied to clipboard')
    } catch {
      setStatus(`Couldn’t copy. The address is ${profile.email}`)
    }
    setTimeout(() => setStatus(''), 2600)
  }
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <p className="mono" data-reveal>06 · Contact</p>
        <h2 id="contact-title" className="contact-title" data-reveal>Have a role in mind? <span>Let’s talk.</span></h2>
        <div className="contact-row" data-reveal>
          <a className="email" href={`mailto:${profile.email}`} data-magnetic>{profile.email}</a>
          <button className="btn btn-sm" type="button" onClick={copy}><Icon name="copy" /> Copy email</button>
        </div>
        <p className="copy-status" role="status" aria-live="polite">{status}</p>
        <div className="contact-links" data-reveal>
          <a className="link-arrow" href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
          <Ext className="link-arrow" href={profile.linkedin}>LinkedIn <Icon name="ne" size={16} /></Ext>
          <Ext className="link-arrow" href={profile.github}>GitHub <Icon name="ne" size={16} /></Ext>
          <a className="link-arrow" href={profile.resume} download>Résumé (PDF) <Icon name="down" size={16} /></a>
        </div>
        <p className="muted" data-reveal>{profile.availability}: backend, full-stack or frontend.</p>
      </div>
    </section>
  )
}

// Renders the build year on the server, then the visitor's year after hydration (no mismatch).
function Year() {
  const [year, setYear] = useState(BUILD_YEAR)
  useEffect(() => setYear(new Date().getFullYear()), [])
  return year
}

export default function App() {
  useReveal()
  usePointerFx()
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="progress" aria-hidden="true" />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />

        <section className="wrap section" id="experience" aria-labelledby="experience-title">
          <SectionHead n="02" title="Experience" id="experience-title" />
          {experience.map((j) => <Job key={j.company} job={j} />)}
        </section>

        <section className="wrap section" id="projects" aria-labelledby="projects-title">
          <SectionHead n="03" title="Selected projects" id="projects-title" />
          {projects.map((p, i) => <Project key={p.id} p={p} i={i} />)}
          <p className="more-work" data-reveal>
            {moreWork.text}{' '}
            <Ext className="link-arrow" href={moreWork.link}>All repositories on GitHub <Icon name="ne" size={16} /></Ext>
          </p>
        </section>

        <section className="wrap section" id="skills" aria-labelledby="skills-title">
          <SectionHead n="04" title="Skills" id="skills-title" />
          <Skills />
        </section>

        <section className="wrap section" id="education" aria-labelledby="education-title">
          <SectionHead n="05" title="Education" id="education-title" />
          <div className="edu" data-reveal>
            <p className="edu-score"><span>{education.score}</span><small>CGPA / 10</small></p>
            <div>
              <h3>{education.school} <span className="muted">({education.short})</span></h3>
              <p>{education.degree}</p>
              <p className="muted">{education.period} · {education.location}</p>
              <p className="muted">{education.extra}</p>
            </div>
          </div>
        </section>

        <Contact />
      </main>
      <footer id="footer" className="wrap">
        <div className="footer">
        <p>© <Year /> {profile.name}</p>
        <p>Employer work is described at a high level, with no code or customer data.</p>
        <a href="#top" className="link-arrow">Back to top ↑</a>
        </div>
      </footer>
    </>
  )
}
