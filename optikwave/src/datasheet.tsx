import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts'
import './styles.css'
import ThemeSwitch from './components/ThemeSwitch'
import { BASE, img } from './content'
import { sheetById } from './datasheets'
import Library from './datasheet/Library'
import Sheet from './datasheet/Sheet'

// /datasheet/<id>/ opens one datasheet; /datasheet/ opens the library. ?p=<id> works in dev too.
function route() {
  const fromPath = location.pathname.slice(`${BASE}datasheet/`.length).split('/')[0]
  return sheetById(new URLSearchParams(location.search).get('p') ?? fromPath)
}

function Page() {
  const sheet = route()
  useEffect(() => {
    document.title = sheet ? `${sheet.name} datasheet · OptikWave (design concept)` : 'Datasheets · OptikWave (design concept)'
  }, [sheet])
  return (
    <div className="ds-page">
      <header className="ds-bar wrap">
        <a className="brand" href={BASE}>
          <img src={img('logo-mark')} alt="" width="30" height="30" />
          <img className="brand-word" src={img('logo-word')} alt="OptikWave concept home" width="112" height="15" />
        </a>
        <nav aria-label="Datasheets">
          {sheet && <a href={`${BASE}datasheet/`}>All datasheets</a>}
          <span className="concept-tag">Concept</span>
        </nav>
      </header>
      <main className="wrap ds-main">{sheet ? <Sheet sheet={sheet} /> : <Library />}</main>
      <ThemeSwitch />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
