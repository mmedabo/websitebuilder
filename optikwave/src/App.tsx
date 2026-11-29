import ThemeSwitch from './components/ThemeSwitch'
import { useHashScroll, useRevealAll } from './hooks'
import { Footer, Nav } from './sections/Chrome'
import { Contact, Insights, Partners, Solutions, Why } from './sections/Company'
import Hero from './sections/Hero'
import Journey from './sections/Journey'
import Planner from './sections/Planner'
import { Boards, Converters, Platform } from './sections/Platform'
import { storiesMode } from './stories/mode'
import { StoryStrip } from './stories/parts'

export default function App() {
  useRevealAll()
  useHashScroll()
  const stories = storiesMode()
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        {stories === 'all' && <StoryStrip />}
        <Journey />
        <Platform stories={stories} />
        <Boards />
        <Planner />
        <Converters />
        <Solutions />
        <Why />
        <Partners />
        <Insights />
        <Contact />
      </main>
      <Footer />
      <ThemeSwitch />
    </>
  )
}
