// Shared by the chart, mockup and diagram tabs. Each of them is a function from a small state
// object to an SVG string, drawn on a 960x600 canvas in the same colours as the people scenes.
// The string is put into the page as HTML, so text goes through esc and values through clean*.

import { COLOR_KEYS, SIZES, type Colors, type SceneTheme, type SizeKey } from './sceneArt.ts'

export interface BaseArt {
  /** null follows the site theme */
  theme: SceneTheme | null
  colors: Partial<Colors>
  title: string
  subtitle: string
  size: SizeKey
  motion: boolean
  /** play again and again, or once */
  loop: boolean
}

export const BASE: BaseArt = {
  theme: null,
  colors: {},
  title: '',
  subtitle: '',
  size: 'wide',
  motion: true,
  loop: true,
}

export type Raw = Record<string, unknown>

/** Saved states and share links can hold anything. */
export const str = (v: unknown, fallback: string, max: number) =>
  typeof v === 'string' ? v.slice(0, max) : fallback
export const num = (v: unknown, fallback: number, min: number, max: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback
export const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback)
export const key = <T extends string>(v: unknown, from: Record<T, unknown>, fallback: T): T =>
  typeof v === 'string' && Object.hasOwn(from, v) ? (v as T) : fallback

export function cleanBase(raw: Raw, blank: BaseArt): BaseArt {
  const colors: BaseArt['colors'] = {}
  for (const k of COLOR_KEYS) {
    const v = (raw.colors as Raw | undefined)?.[k]
    if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) colors[k] = v
  }
  return {
    theme: raw.theme === 'light' || raw.theme === 'dark' ? raw.theme : null,
    colors,
    title: str(raw.title, blank.title, 48),
    subtitle: str(raw.subtitle, blank.subtitle, 70),
    size: key(raw.size, SIZES, blank.size),
    motion: bool(raw.motion, blank.motion),
    loop: bool(raw.loop, blank.loop),
  }
}

export const readRaw = (json: string | null): Raw => {
  try {
    const v = JSON.parse(json ?? '')
    return v && typeof v === 'object' ? (v as Raw) : {}
  } catch {
    return {}
  }
}

export const esc = (s: string) =>
  s.replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]!)

export const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1)}…` : s)

export const rect = (
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  rx = 10,
  extra = ''
) =>
  `<rect x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${+Math.max(0, w).toFixed(1)}" height="${+Math.max(0, h).toFixed(1)}" rx="${rx}" fill="${fill}" ${extra}/>`

export const text = (
  x: number,
  y: number,
  s: string,
  fill: string,
  size = 18,
  anchor: 'start' | 'middle' | 'end' = 'start',
  weight = 700
) =>
  `<text x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" font-family="system-ui,Segoe UI,sans-serif" font-size="${+size.toFixed(1)}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}">${esc(s)}</text>`

/** An element that enters after `delay` seconds. `kind` is one of the classes in motionCss. */
export const enter = (kind: 'grow' | 'wide' | 'pop' | 'draw', delay: number, body: string) =>
  `<g class="ia-${kind}" style="animation-delay:${+delay.toFixed(2)}s">${body}</g>`

function motionCss(loop: boolean) {
  const run = (name: string) =>
    `.ia-${name}{animation:ia-${name} ${loop ? '9s' : '1.2s'} ease-out ${loop ? 'infinite' : '1'} backwards;transform-box:fill-box}`
  // in a loop the entrance takes the first tenth, then the picture holds
  const at = loop ? '12%' : '100%'
  const hold = loop ? ',100%' : ''
  return (
    run('grow') +
    run('wide') +
    run('pop') +
    run('draw') +
    '.ia-grow{transform-origin:bottom}.ia-wide{transform-origin:left}' +
    `@keyframes ia-grow{from{transform:scaleY(0)}${at}${hold}{transform:scaleY(1)}}` +
    `@keyframes ia-wide{from{transform:scaleX(0)}${at}${hold}{transform:scaleX(1)}}` +
    `@keyframes ia-pop{from{opacity:0;transform:translateY(18px)}${at}${hold}{opacity:1;transform:translateY(0)}}` +
    `@keyframes ia-draw{from{opacity:0}${at}${hold}{opacity:1}}` +
    '.ia-flow{animation:ia-flow 1s linear infinite}@keyframes ia-flow{to{stroke-dashoffset:-24}}' +
    '@media (prefers-reduced-motion:reduce){[class^=ia-]{animation:none!important}}'
  )
}

/** The finished picture at the chosen size, with background, headline and second line. */
export function svgDoc(state: BaseArt, t: Colors, label: string, body: string, css = '') {
  const { w, h } = SIZES[state.size]
  const wide = w / h > 1.6
  const vw = wide ? 600 * (w / h) : 960
  const vh = wide ? 600 : 960 / (w / h)
  const vx = (960 - vw) / 2
  const vy = (600 - vh) / 2
  const style = state.motion ? `<style>${motionCss(state.loop)}${css}</style>` : ''
  const head =
    (state.title ? text(48, 62, state.title, t.text, 32) : '') +
    (state.subtitle ? text(48, 92, state.subtitle, t.text, 18, 'start', 400) : '')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">${style}${rect(vx, vy, vw, vh, t.bg, 0)}${head}${body}</svg>`
}
