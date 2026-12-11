// Shapes shared by the scene files. Colours come from the theme, so every picture can be recoloured.

import type { Colors } from './sceneArt.ts'

type N = number
type S = string

/* ---------- props ---------- */
export const r = (x: N, y: N, w: N, h: N, fill: S, rx = 12, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`
export const c = (x: N, y: N, rad: N, fill: S, extra = '') =>
  `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" ${extra}/>`
export const p = (d: S, stroke: S, w = 6, fill = 'none', extra = '') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`
export const tx = (x: N, y: N, s: S, fill: S, size = 18, extra = '') =>
  `<text x="${x}" y="${y}" font-family="system-ui,Segoe UI,sans-serif" font-size="${size}" font-weight="700" fill="${fill}" ${extra}>${s}</text>`
export const anim = (cls: S, delay: N, body: S) =>
  `<g class="${cls}" style="animation-delay:${delay}s">${body}</g>`
export const bars = (x: N, y: N, hs: N[], w: N, t: Colors) =>
  hs
    .map((h, i) =>
      anim(
        'ss-grow',
        i * 0.15,
        r(x + i * (w + 12), y - h, w, h, i % 3 === 2 ? t.accent2 : t.accent, 5)
      )
    )
    .join('')
export const lines = (x: N, y: N, ws: N[], fill: S) =>
  ws.map((w, i) => r(x, y + i * 16, w, 8, fill, 4)).join('')
export const board = (x: N, y: N, w: N, h: N, t: Colors) =>
  r(x, y, w, h, t.panel, 14, `stroke="${t.text}" stroke-width="4"`)
export const table = (y: N, t: Colors) =>
  r(40, y, 880, 28, t.text, 10) + r(90, y + 28, 780, 600 - y, t.soft, 0)
export const laptop = (x: N, y: N, t: Colors) =>
  r(x, y - 78, 122, 78, t.text, 8) +
  c(x + 61, y - 40, 9, t.accent, 'class="ss-pulse"') +
  r(x - 14, y, 150, 10, t.text, 5)
export const mug = (x: N, y: N, t: Colors) =>
  r(x, y - 30, 26, 30, t.accent2, 5) + p(`M${x + 26} ${y - 24}q14 7 0 15`, t.accent2, 5)
export const plant = (x: N, y: N, t: Colors) =>
  p(`M${x} ${y - 34}q-30 -22 -24 -56q26 12 24 56q2 -50 34 -62q4 40 -34 62`, t.accent, 5, t.accent) +
  p(`M${x - 22} ${y - 36}h44l-8 36h-28z`, t.accent2, 4, t.accent2)
export const bubble = (x: N, y: N, w: N, h: N, fill: S, tail: boolean) =>
  r(x, y, w, h, fill, 18) +
  p(
    tail ? `M${x + 34} ${y + h - 2}l-8 24 32 -24` : `M${x + w - 34} ${y + h - 2}l8 24 -32 -24`,
    fill,
    2,
    fill
  )
export const check = (x: N, y: N, t: Pick<Colors, 'accent'>) =>
  c(x, y, 22, t.accent) + p(`M${x - 10} ${y}l7 8 13 -15`, '#fff', 5)
export const spark = (x: N, y: N, s: N, fill: S) =>
  p(
    `M${x} ${y - s}q${s / 5} ${s * 0.8} ${s} ${s}q${-s * 0.8} ${s / 5} ${-s} ${s}q${-s / 5} ${-s * 0.8} ${-s} ${-s}q${s * 0.8} ${-s / 5} ${s} ${-s}z`,
    fill,
    1,
    fill
  )
export const robot = (x: N, y: N, t: Colors) =>
  anim(
    'ss-float',
    0,
    p(`M${x} ${y - 92}v22`, t.text, 6) +
      c(x, y - 100, 11, t.accent2, 'class="ss-pulse"') +
      r(x - 76, y - 70, 152, 122, t.panel, 34, `stroke="${t.text}" stroke-width="6"`) +
      r(x - 54, y - 44, 108, 62, t.text, 24) +
      c(x - 24, y - 14, 11, t.accent, 'class="ss-blink"') +
      c(x + 24, y - 14, 11, t.accent, 'class="ss-blink"') +
      p(`M${x - 18} ${y + 30}q18 12 36 0`, t.text, 5) +
      r(x - 96, y - 34, 18, 48, t.accent, 8) +
      r(x + 78, y - 34, 18, 48, t.accent, 8)
  )
export const flow = (d: S, t: Colors) =>
  p(d, t.accent, 5, 'none', 'stroke-dasharray="10 12" class="ss-flow"')
