// Timing for talking scenes: who speaks when, and the keyframes that move their mouth, head and
// arm and show their speech bubble. Everything is CSS inside the SVG, so downloads keep it.

export interface Line {
  p: number
  say: string
}
export const ACTS = {
  auto: 'Follow the script',
  talk: 'Keep talking',
  point: 'Keep pointing',
  nod: 'Nod along',
  still: 'Stand still',
} as const
export type Act = keyof typeof ACTS

/** A slice of the loop, as fractions from 0 to 1. */
export type Span = [from: number, to: number]

export const spansOf = (lines: Line[], person: number): Span[] =>
  lines.flatMap((l, i): Span[] =>
    l.p === person ? [[i / lines.length, (i + 1) / lines.length]] : []
  )

/** The whole loop cut into pieces of about three seconds, for movement that never stops. */
export const always = (seconds: number): Span[] => {
  const n = Math.max(1, Math.round(seconds / 3))
  return Array.from({ length: n }, (_, i): Span => [i / n, (i + 1) / n])
}

const pct = (n: number) => `${+(n * 100).toFixed(2)}%`

/** Rest, move through `angles` inside each span, rest again. */
export function swing(name: string, spans: Span[], angles: number[]) {
  let frames = '0%,100%{transform:rotate(0deg)}'
  for (const [a, b] of spans) {
    const step = (b - a) / (angles.length + 1)
    if (a > 0) frames += `${pct(a)}{transform:rotate(0deg)}`
    angles.forEach((deg, i) => {
      frames += `${pct(a + step * (i + 1))}{transform:rotate(${deg}deg)}`
    })
    if (b < 1) frames += `${pct(b)}{transform:rotate(0deg)}`
  }
  return `@keyframes ${name}{${frames}}`
}

/** Visible only inside the spans. */
export function show(name: string, spans: Span[]) {
  let frames = ''
  let at = 0
  for (const [a, b] of spans) {
    if (a > at) frames += `${pct(at)},${pct(a - 0.002)}{opacity:0}`
    frames += `${pct(a)},${pct(b - 0.002)}{opacity:1}`
    at = b
  }
  if (at < 1) frames += `${pct(at)},100%{opacity:0}`
  return `@keyframes ${name}{${frames}}`
}

export const run = (name: string, seconds: number, extra = '') =>
  `.${name}{animation:${name} ${+seconds.toFixed(2)}s ease-in-out infinite${extra}}`

/** Break a line of speech into short rows for a bubble. */
export function wrap(text: string, width = 20) {
  const rows: string[] = []
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = rows[rows.length - 1]
    if (last && last.length + word.length < width) rows[rows.length - 1] = `${last} ${word}`
    else rows.push(...(word.match(new RegExp(`.{1,${width}}`, 'g')) ?? []))
  }
  return rows.slice(0, 3)
}
