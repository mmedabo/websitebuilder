import ThemeSwitch from './components/ThemeSwitch'
import { useRevealAll } from './hooks'
import { Footer, Nav } from './sections/Chrome'
import { Contact, Insights, Partners, Solutions, Why } from './sections/Company'
import Hero from './sections/Hero'
import Journey from './sections/Journey'
import Planner from './sections/Planner'
import { Boards, Converters, Platform } from './sections/Platform'

export default function App() {
  useRevealAll()
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Journey />
        <Platform />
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
