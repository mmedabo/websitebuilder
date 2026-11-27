import { useState } from 'react'
import LinkDiagram from '../components/LinkDiagram'
import { BASE, company, img, journey } from '../content'
import { checksOf, sheetById, type Sheet as SheetT, type Spec, type Table } from '../datasheets'
import SheetDiagram from './SheetDiagram'

export const sheetUrl = (id: string) => `${BASE}datasheet/${id}/`

function Value({ v }: { v: Spec['value'] }) {
  if (!Array.isArray(v)) return <>{v}</>
  // A list of short codes (board names) reads better as one line.
  if (v.length > 4 && v.every((x) => x.length <= 12))
    return (
      <ul className="inline-list">
        {v.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    )
  return (
    <ul>
      {v.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  )
}

// One review flag: a numbered marker beside the value, listed again in the notes.
function Flag({ n }: { n: number }) {
  return (
    <sup className="flag" aria-label={`review note ${n}`}>
      {n}
    </sup>
  )
}

export default function Sheet({ sheet }: { sheet: SheetT }) {
  const [notes, setNotes] = useState(true)
  const [copied, setCopied] = useState(false)
  const checks = checksOf(sheet)
  const flagNo = (where: string) => checks.findIndex((c) => c.where === where) + 1
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      setCopied(false)
    }
  }
  return (
    <>
      <div className="ds-actions" role="toolbar" aria-label="Datasheet actions">
        <button className="btn" onClick={() => print()}>
          Save as PDF
        </button>
        <button className="btn btn-ghost" onClick={copy}>
          {copied ? (
            <>
              <svg className="tick" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8.5 L6.5 12 L13 4.5" />
              </svg>
              Link copied
            </>
          ) : (
            'Copy link'
          )}
        </button>
        <a className="btn btn-ghost" href={`mailto:${company.email}?subject=${encodeURIComponent(`Datasheet question: ${sheet.name}`)}`}>
          Ask sales
        </a>
        {checks.length > 0 && (
          <button className="btn btn-ghost" aria-pressed={notes} onClick={() => setNotes(!notes)}>
            Review notes ({checks.length})
          </button>
        )}
      </div>

      <article className={`sheet ${notes ? 'show-notes' : ''}`} aria-labelledby="sheet-title">
        <header className="sheet-head">
          <div>
            <p className="sheet-kind">
              Datasheet · {sheet.kind} · {sheet.family}
            </p>
            <h1 id="sheet-title">{sheet.name}</h1>
            <p className="sheet-tag">{sheet.tagline}</p>
          </div>
          <img className="sheet-logo" src={img('logo-dark')} alt="OptikWave" width="90" height="60" />
        </header>

        <div className="sheet-hero">
          <figure className="sheet-photo">
            <img src={img(sheet.img)} alt={`${sheet.name}, product photo`} />
          </figure>
          <dl className="sheet-figures">
            {sheet.figures.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="sheet-summary">{sheet.summary}</p>

        <section className="sheet-block">
          <h2>At a glance</h2>
          <SheetDiagram sheet={sheet} />
        </section>

        <section className="sheet-block sheet-where">
          <h2>Where it sits in a DWDM link</h2>
          <LinkDiagram stage={sheet.stage} title={`${sheet.name} works at the ${journey[sheet.stage].title.toLowerCase()} stage of a DWDM link.`} />
          <p className="sheet-small">
            Step {journey[sheet.stage].step}: {journey[sheet.stage].title}. <a href={`${BASE}#step-${journey[sheet.stage].id}`}>See it in the 3D journey</a>.
          </p>
        </section>

        {sheet.features && (
          <section className="sheet-block">
            <h2>Features</h2>
            <ul className="sheet-features">
              {sheet.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </section>
        )}

        {sheet.groups.map((g) => (
          <section key={g.title} className="sheet-block">
            <h2>{g.title}</h2>
            <table className="spec-table">
              <tbody>
                {g.specs.map((s) => (
                  <tr key={s.label} className={s.check ? 'has-check' : undefined}>
                    <th scope="row">
                      {s.label}
                      {s.check && <Flag n={flagNo(s.label)} />}
                    </th>
                    <td>
                      <Value v={s.value} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}

        {sheet.tables?.map((t) => (
          <section key={t.title} className="sheet-block">
            <h2>
              {t.title}
              {t.check && <Flag n={flagNo(t.title)} />}
            </h2>
            <div className="table-scroll" tabIndex={0} role="region" aria-label={t.title}>
              <table className="grid-table">
                <thead>
                  <tr>
                    {t.head.map((h, i) => (
                      <th key={i} scope="col">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {t.rows.map((r, i) => (
                    <tr key={i}>
                      {r.map((c, j) =>
                        j === 0 ? (
                          <th key={j} scope="row">
                            {c}
                          </th>
                        ) : (
                          <td key={j}>{c}</td>
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {t.note && <p className="sheet-small">Note: {t.note}</p>}
            <Reach t={t} />
          </section>
        ))}

        {checks.length > 0 && (
          <aside className="sheet-notes" aria-label="Review notes for the OptikWave team">
            <h2>Review notes for the OptikWave team</h2>
            <p>Values above are copied as the source writes them. These need a decision before the datasheet goes public.</p>
            <ol>
              {checks.map((c) => (
                <li key={c.where}>
                  <strong>{c.where}:</strong> {c.text}
                </li>
              ))}
            </ol>
          </aside>
        )}

        {sheet.related.length > 0 && (
          <nav className="sheet-block sheet-related" aria-label="Related datasheets">
            <h2>Related datasheets</h2>
            <ul>
              {sheet.related.map((id) => {
                const r = sheetById(id)!
                return (
                  <li key={id}>
                    <a href={sheetUrl(id)}>
                      <img src={img(r.img)} alt="" width="64" height="40" loading="lazy" />
                      <span>
                        <strong>{r.name}</strong>
                        {r.tagline}
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}

        <footer className="sheet-foot">
          <p>
            Source: {sheet.source}
            {sheet.url && (
              <>
                {' '}
                (<a href={sheet.url}>{sheet.url.replace('https://', '')}</a>)
              </>
            )}
            . Design concept: figures to be confirmed by OptikWave.
          </p>
          <p>
            {company.email} · {company.phone} · {company.web}
          </p>
        </footer>
      </article>
    </>
  )
}

// Reach chart for optics tables that list "Max Distance": bars on a log scale.
function Reach({ t }: { t: Table }) {
  const row = t.rows.find((r) => r[0] === 'Max Distance')
  if (!row) return null
  const km = row.slice(1).map((d) => {
    const n = parseFloat(d.replace(/[^0-9.]/g, ''))
    return /km/i.test(d) ? n : n / 1000
  })
  const max = Math.log10(Math.max(...km) * 10)
  return (
    <figure className="reach">
      <figcaption>Maximum distance per optic (log scale)</figcaption>
      <ul>
        {t.head.slice(1).map((h, i) => (
          <li key={h}>
            <span>{h}</span>
            <i style={{ width: `${(Math.log10(km[i] * 10) / max) * 100}%` }} />
            <b>{row[i + 1]}</b>
          </li>
        ))}
      </ul>
    </figure>
  )
}
