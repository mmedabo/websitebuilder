import { useEffect, useState } from 'react'
import { BASE, company, img } from '../content'

export const NAV = [
  ['journey', 'How it works'],
  ['platform', 'UTP series'],
  ['planner', 'Capacity'],
  ['solutions', 'Solutions'],
  ['partners', 'Partners'],
  ['contact', 'Contact'],
] as const

export function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(scrollY > 24)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="wrap nav-row">
        <a className="brand" href={`${BASE}#top`}>
          <img src={img('logo-mark')} alt="" width="30" height="30" />
          <img className="brand-word" src={img('logo-word')} alt="OptikWave" width="112" height="15" />
        </a>
        <nav id="nav-links" className={`nav-links ${open ? 'is-open' : ''}`} aria-label="Main">
          {NAV.map(([id, text]) => (
            <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
              {text}
            </a>
          ))}
          <a href={`${BASE}datasheet/`}>Datasheets</a>
        </nav>
        <div className="nav-end">
          <span className="concept-tag" title="Design concept. Not the official OptikWave website.">
            Concept
          </span>
          <a className="btn btn-small" href={`${BASE}present/`}>
            Present
          </a>
          <button className="nav-toggle" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(!open)}>
            <span className="sr-only">Menu</span>
            <span aria-hidden="true" className="burger" />
          </button>
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <img src={img('logo-light')} alt="OptikWave" width="90" height="60" />
          <p className="footer-motto">{company.motto}</p>
        </div>
        <div>
          <h2 className="footer-h">Contact</h2>
          <p>
            <a href={`mailto:${company.email}`}>{company.email}</a>
            <br />
            <a href={company.phoneHref}>{company.phone}</a>
          </p>
        </div>
        <div>
          <h2 className="footer-h">This concept</h2>
          <p>
            <a href={`${BASE}datasheet/`}>Datasheets</a>
            <br />
            <a href={`${BASE}present/`}>Presentation</a>
            <br />
            <a href={`${BASE}hero-lab/`}>Hero ideas</a>
            <br />
            <a href={`${BASE}scroll-stories/`}>Scroll stories</a>
            <br />
            <a href={`${BASE}prototypes/`}>Prototypes</a>
            <br />
            <a href={`${BASE}v2/`}>Design 2</a>
            <br />
            <a href={`${BASE}audit/`}>Review of the current site</a>
          </p>
        </div>
      </div>
      <p className="wrap footer-note">
        Design concept for discussion with the OptikWave team. Not the official OptikWave website. Text and figures come from optikwave.com and the
        UTP brochure v1.3; the DWDM explanations are general background.
      </p>
    </footer>
  )
}
