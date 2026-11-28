import { useEffect, useState } from 'react'

// Background options. The early script in each page's <head> applies the saved
// choice before the first paint; this module keeps it in sync afterwards.
export const THEMES = [
  { id: 'dark', short: 'Dark', name: 'Dark (current)' },
  { id: 'screens', short: 'A', name: 'A · Light, dark screens' },
  { id: 'ink', short: 'B', name: 'B · Light, ink drawing' },
  { id: 'dive', short: 'C', name: 'C · Light, dark in the fibre' },
  { id: 'auto', short: 'Auto', name: 'D · Auto: follows the device' },
] as const
export type Choice = (typeof THEMES)[number]['id']
export type Resolved = Exclude<Choice, 'auto'>

const KEY = 'ow-theme'
const light = () => matchMedia('(prefers-color-scheme: light)').matches
export const resolve = (c: Choice): Resolved => (c === 'auto' ? (light() ? 'screens' : 'dark') : c)

export function applyTheme(c: Choice) {
  const html = document.documentElement
  html.dataset.themeChoice = c
  html.dataset.theme = resolve(c)
  try {
    localStorage.setItem(KEY, c)
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  // Keep the choice in the address, so a link opens the same option.
  const u = new URL(location.href)
  u.searchParams.set('theme', c)
  history.replaceState(history.state, '', u)
}

// Section background effects on or off, kept like the background option (?fx=off).
export function applyFx(on: boolean) {
  document.documentElement.dataset.fx = on ? 'on' : 'off'
  try {
    localStorage.setItem('ow-fx', on ? 'on' : 'off')
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  const u = new URL(location.href)
  if (on) u.searchParams.delete('fx')
  else u.searchParams.set('fx', 'off')
  history.replaceState(history.state, '', u)
}

// The resolved option, updated when the switch or the device setting changes.
export function useTheme(): Resolved {
  const read = () => (document.documentElement.dataset.theme as Resolved) || 'dark'
  const [t, setT] = useState<Resolved>(read)
  useEffect(() => {
    const mo = new MutationObserver(() => setT(read()))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const mq = matchMedia('(prefers-color-scheme: light)')
    const onDevice = () => {
      if (document.documentElement.dataset.themeChoice === 'auto') document.documentElement.dataset.theme = resolve('auto')
    }
    mq.addEventListener('change', onDevice)
    return () => {
      mo.disconnect()
      mq.removeEventListener('change', onDevice)
    }
  }, [])
  return t
}
