import { createContext, useContext } from 'react'
import { CHANNELS, CHANNELS_INK, GREY } from '../channels'

// Scene colours. "glow" lights up a dark screen; "ink" draws on a light page (option B),
// where added light would vanish, so it uses normal blending and deeper colours.
export type Palette = {
  ink: boolean
  channels: string[]
  grey: string
  ring: string
  dust: string
  fibre: string
  cut: string
  idle: string
  active: string
  glow: string
  body: string
  label: string
  lineOpacity: number
}
export const GLOW: Palette = {
  ink: false,
  channels: CHANNELS,
  grey: GREY,
  ring: '#9ad8ff',
  dust: '#6d86b0',
  fibre: '#5aa9ff',
  cut: '#ff4d6d',
  idle: '#2c4466',
  active: '#7dd3fc',
  glow: '#0b2a4a',
  body: '#0d1626',
  label: '#9fb6d8',
  lineOpacity: 0.22,
}
export const INK: Palette = {
  ink: true,
  channels: CHANNELS_INK,
  grey: '#6b7a92',
  ring: '#1d4ed8',
  dust: '#9aa7bd',
  fibre: '#1d4ed8',
  cut: '#e11d48',
  idle: '#9aa7bd',
  active: '#1d4ed8',
  glow: '#000000',
  body: '#eef2f7',
  label: '#4a5872',
  lineOpacity: 0.4,
}
export const PaletteCtx = createContext<Palette>(GLOW)
export const usePalette = () => useContext(PaletteCtx)
