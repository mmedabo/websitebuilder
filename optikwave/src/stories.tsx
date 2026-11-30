import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts'
import './styles.css'
import ThemeSwitch from './components/ThemeSwitch'
import { BASE, img } from './content'
import { useHashScroll } from './hooks'
import { StoryBand, StoryWavelengths, StoryCopper } from './stories/more'
import { StoryNode, StoryRack, StoryStrip } from './stories/parts'

function Page() {
  useHashScroll()
  return (
    <div className="ds-page stories">
      <header className="ds-bar wrap">
        <a className="brand" href={BASE}>
          <img src={img('logo-mark')} alt="" width="30" height="30" />
          <img className="brand-word" src={img('logo-word')} alt="OptikWave concept home" width="112" height="15" />
        </a>
        <nav aria-label="Concept pages">
          <a href={`${BASE}hero-lab/`}>Hero ideas</a>
          <a href={`${BASE}prototypes/`}>Prototypes</a>
          <span className="concept-tag">Concept</span>
        </nav>
      </header>
      <main>
        <header className="wrap story-intro">
          <p className="label">Scroll stories</p>
          <h1 className="h2">Scroll, and the hardware tells its own story</h1>
          <p className="lead">
            Six samples of scroll-driven storytelling. The scene stays in place and your scroll plays it, forwards and backwards. Product images and wording
            come from the OptikWave brochure; the fibre layers are general background.
          </p>
        </header>
        <StoryNode />
        <StoryStrip />
        <StoryRack />
        <header className="wrap story-intro" id="more-stories">
          <p className="label">Three more</p>
          <h2 className="h2">The same idea on the converters, DWDM and capacity</h2>
        </header>
        <StoryCopper />
        <StoryWavelengths />
        <StoryBand />
        <p className="wrap fine story-end">
          Sketches to compare with the hero concepts. In the full site, one story could follow the hero or replace a section.
        </p>
      </main>
      <ThemeSwitch />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
