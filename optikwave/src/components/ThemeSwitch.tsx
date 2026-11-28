import { useState } from 'react'
import { applyFx, applyTheme, THEMES, type Choice } from '../theme'

// Lets the team compare the background options on any page.
export default function ThemeSwitch({ inline = false }: { inline?: boolean }) {
  const [choice, setChoice] = useState<Choice>(() => (document.documentElement.dataset.themeChoice as Choice) || 'dark')
  const pick = (c: Choice) => {
    applyTheme(c)
    setChoice(c)
  }
  const [fx, setFx] = useState(() => document.documentElement.dataset.fx !== 'off')
  const current = THEMES.find((t) => t.id === choice)!
  return (
    <div className={inline ? 'theme-switch is-inline' : 'theme-switch'} role="radiogroup" aria-label="Background option">
      <span aria-hidden="true">Background</span>
      {THEMES.map((t) => (
        <button key={t.id} role="radio" aria-checked={choice === t.id} title={t.name} aria-label={t.name} onClick={() => pick(t.id)}>
          {t.short}
        </button>
      ))}
      <span className="theme-name" aria-live="polite">
        {current.name}
      </span>
      <button
        className="fx-toggle"
        aria-pressed={fx}
        title="Moving light effects in the section backgrounds"
        onClick={() => {
          applyFx(!fx)
          setFx(!fx)
        }}
      >
        Effects {fx ? 'on' : 'off'}
      </button>
    </div>
  )
}
