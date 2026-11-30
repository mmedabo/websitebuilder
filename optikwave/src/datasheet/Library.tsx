import { Fragment, useMemo, useState } from 'react'
import { img } from '../content'
import { COMPARE_ROWS, finder, searchIndex, sheets, type Sheet } from '../datasheets'
import { sheetUrl } from './Sheet'

const KINDS: Sheet['kind'][] = ['Chassis', 'Service boards', 'Media converter']
const chassis = sheets.filter((s) => s.kind === 'Chassis')

// Lower case, and the same dash for every dash, so "-40" finds "–40".
const norm = (s: string) => s.toLowerCase().replace(/[‐‑–—−]/g, '-').replace(/[”″]/g, '"')

function Search() {
  const [q, setQ] = useState('')
  const index = useMemo(searchIndex, [])
  const words = norm(q).split(/\s+/).filter(Boolean)
  const hits = words.length ? index.filter((h) => words.every((w) => norm(`${h.sheet.name} ${h.label} ${h.text}`).includes(w))) : []
  return (
    <section className="lib-block" aria-labelledby="search-h">
      <h2 id="search-h" className="h3">
        Search every spec
      </h2>
      <label className="field">
        <span>Try “QSFP-DD”, “-72 VDC”, “80Km” or “ETSI”</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search specs" />
      </label>
      {words.length > 0 && (
        <>
          <p className="lib-count" aria-live="polite">
            {hits.length} {hits.length === 1 ? 'match' : 'matches'}
            {hits.length > 30 ? ', first 30 shown' : ''}
          </p>
          <ul className="hits">
            {hits.slice(0, 30).map((h, i) => (
              <li key={i}>
                <a href={sheetUrl(h.sheet.id)}>
                  <strong>{h.sheet.name}</strong>
                  <span className="hit-label">{h.label}</span>
                  <span>{h.text}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

function Finder() {
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const fit = chassis.filter((c) =>
    finder.every((q) => {
      const a = answers[q.id]
      if (a === undefined) return true
      const keep = q.options[a].keep as readonly string[] | null
      return !keep || keep.includes(c.id)
    }),
  )
  const answered = Object.keys(answers).length
  return (
    <section className="lib-block finder" aria-labelledby="finder-h">
      <h2 id="finder-h" className="h3">
        Which chassis fits?
      </h2>
      <div className="finder-grid">
        <div>
          {finder.map((q) => (
            <fieldset key={q.id} className="seg">
              <legend>{q.q}</legend>
              {q.options.map((o, i) => (
                <label key={o.label}>
                  <input type="radio" name={q.id} checked={answers[q.id] === i} onChange={() => setAnswers({ ...answers, [q.id]: i })} />
                  <span>{o.label}</span>
                </label>
              ))}
            </fieldset>
          ))}
          {answered > 0 && (
            <button className="btn btn-ghost btn-small" onClick={() => setAnswers({})}>
              Start again
            </button>
          )}
        </div>
        <div className="finder-out" aria-live="polite">
          <p className="lib-count">
            {fit.length === 0
              ? 'No chassis matches all answers. Ask sales: the boards may fit another layout.'
              : answered === 0
                ? 'All five chassis. Answer a question to narrow the list.'
                : `${fit.length} ${fit.length === 1 ? 'chassis fits' : 'chassis fit'}`}
          </p>
          <ul className="fit-list">
            {fit.map((c) => (
              <li key={c.id}>
                <a href={sheetUrl(c.id)}>
                  <img src={img(c.img)} alt="" loading="lazy" />
                  <strong>{c.name}</strong>
                  <span>{c.figures.slice(0, 2).map((f) => `${f.value} ${f.label.toLowerCase()}`).join(' · ')}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

// Values are shown as the brochure writes them, but compared on meaning:
// case, spacing, dash style and a trailing "Slots" do not make two values different.
const sameValue = (v: string) => norm(v).replace(/\s*slots?$/, '').replace(/\s+/g, ' ').trim()

function Compare() {
  // Start with two chassis that share some rows, so "Differences only" has something to hide.
  const [pick, setPick] = useState<string[]>(['utp1800-1u', 'utp1800-2u'])
  const [diffOnly, setDiffOnly] = useState(false)
  const cols = chassis.filter((c) => pick.includes(c.id))
  const all = COMPARE_ROWS.map(([label, get]) => {
    const vals = cols.map(get)
    return { label, vals, same: vals.every((v) => sameValue(v) === sameValue(vals[0])) }
  })
  const differ = all.filter((r) => !r.same).length
  const rows = all.filter((r) => !diffOnly || !r.same)
  const toggle = (id: string) => setPick(pick.includes(id) ? pick.filter((x) => x !== id) : [...pick, id])
  return (
    <section className="lib-block" aria-labelledby="compare-h">
      <h2 id="compare-h" className="h3">
        Compare chassis
      </h2>
      <div className="filter" role="group" aria-label="Chassis to compare">
        {chassis.map((c) => (
          <button key={c.id} aria-pressed={pick.includes(c.id)} onClick={() => toggle(c.id)}>
            {c.name}
          </button>
        ))}
        <label className="check">
          <input type="checkbox" checked={diffOnly} onChange={(e) => setDiffOnly(e.target.checked)} /> Differences only
        </label>
      </div>
      <p className="lib-count" aria-live="polite">
        {cols.length < 2
          ? ''
          : differ === all.length
            ? `All ${all.length} rows differ for these chassis, so "Differences only" has nothing to hide.`
            : `${differ} of ${all.length} rows differ${diffOnly ? `; ${all.length - differ} shared rows hidden` : ''}.`}
      </p>
      {cols.length < 2 ? (
        <p className="lib-count">Pick two or more chassis.</p>
      ) : (
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Chassis comparison">
          <table className="grid-table compare">
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">Spec</span>
                </th>
                {cols.map((c) => (
                  <th key={c.id} scope="col">
                    <a href={sheetUrl(c.id)}>{c.name}</a>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className={r.same ? 'is-same' : 'is-diff'}>
                  <th scope="row">{r.label}</th>
                  {r.vals.map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="fine">Rows that differ have a yellow edge. Values as the brochure writes them; “—” means the brochure gives none.</p>
    </section>
  )
}

export default function Library() {
  return (
    <>
      <header className="lib-head">
        <p className="label">Datasheets</p>
        <h1 className="h2">Every spec, on one page per product</h1>
        <p className="lead">
          Web datasheets for the UTP series, the service boards and the media converters. Each one prints to a clean A4 PDF. Figures are copied from the UTP
          brochure v1.3 and the product pages.
        </p>
      </header>
      {KINDS.map((k) => (
        <Fragment key={k}>
          <h2 className="h3 lib-kind">{k === 'Media converter' ? 'Media converters' : k}</h2>
          <ul className="sheet-cards">
            {sheets
              .filter((s) => s.kind === k)
              .map((s) => (
                <li key={s.id}>
                  <a href={sheetUrl(s.id)}>
                    <span className="card-plate">
                      <img src={img(s.img)} alt="" loading="lazy" />
                    </span>
                    <strong>{s.name}</strong>
                    <span>{s.tagline}</span>
                    <span className="card-figs">
                      {s.figures.slice(0, 2).map((f) => (
                        <span key={f.label}>
                          <b>{f.value}</b> {f.label}
                        </span>
                      ))}
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </Fragment>
      ))}
      <Finder />
      <Compare />
      <Search />
    </>
  )
}
