// The process diagrams tab: one step per line, "Title | detail".

import {
  BASE,
  bool,
  cleanBase,
  clip,
  enter,
  key,
  readRaw,
  rect,
  str,
  svgDoc,
  text,
  type BaseArt,
} from './artShared.ts'
import { wrap } from './sceneStory.ts'
import type { Colors } from './sceneArt.ts'

export const LAYOUTS = {
  row: 'Left to right',
  column: 'Top to bottom',
  cycle: 'Cycle',
  funnel: 'Funnel',
  timeline: 'Timeline',
} as const
export const SHAPES = { soft: 'Rounded', pill: 'Pill', square: 'Square' } as const

export interface FlowState extends BaseArt {
  layout: keyof typeof LAYOUTS
  shape: keyof typeof SHAPES
  steps: string
  numbers: boolean
  /** which step to pick out, 0 for none */
  highlight: number
}

export const FLOW_BLANK: FlowState = {
  ...BASE,
  title: 'How it works',
  layout: 'row',
  shape: 'soft',
  steps:
    'Sign up | Takes a minute\nConnect | Link your data\nReview | Check the result\nShare | Send it to the team',
  numbers: true,
  highlight: 0,
}

export const FLOW_PRESETS: Record<string, Partial<FlowState>> = {
  'How it works': {},
  'Build cycle': {
    layout: 'cycle',
    title: 'Our build cycle',
    steps: 'Plan\nBuild\nTest\nShip\nLearn',
  },
  'Sales funnel': {
    layout: 'funnel',
    title: 'From visit to customer',
    steps: 'Visitors\nSign-ups\nTrials\nCustomers',
    numbers: false,
  },
  Roadmap: {
    layout: 'timeline',
    title: 'Roadmap',
    steps: 'January | Research\nMarch | Beta\nJune | Launch\nSeptember | Teams\nDecember | Mobile',
    numbers: false,
  },
  Onboarding: {
    layout: 'column',
    title: 'Your first week',
    steps:
      'Day one | Accounts and laptop\nDay two | Meet the team\nDay three | First small fix\nDay five | Review together',
  },
}

export interface Step {
  title: string
  detail: string
}

export const parseSteps = (steps: string): Step[] =>
  steps
    .split('\n')
    .map((line) => line.split('|'))
    .filter(([title]) => title.trim())
    .slice(0, 8)
    .map(([title, ...rest]) => ({ title: title.trim(), detail: rest.join('|').trim() }))

export function cleanFlow(json: string | null): FlowState {
  const raw = readRaw(json)
  if (!json) return FLOW_BLANK
  const highlight = raw.highlight
  return {
    ...cleanBase(raw, FLOW_BLANK),
    layout: key(raw.layout, LAYOUTS, FLOW_BLANK.layout),
    shape: key(raw.shape, SHAPES, FLOW_BLANK.shape),
    steps: str(raw.steps, FLOW_BLANK.steps, 600),
    numbers: bool(raw.numbers, true),
    highlight: Number.isInteger(highlight) ? Math.min(8, Math.max(0, highlight as number)) : 0,
  }
}

export function renderFlow(s: FlowState, t: Colors) {
  const steps = parseSteps(s.steps)
  const doc = (body: string) => svgDoc(s, t, s.title || 'Process diagram', body)
  const n = steps.length
  if (!n) return doc(text(480, 320, 'Add one step per line', t.text, 24, 'middle'))

  const picked = (i: number) => s.highlight === i + 1
  const fill = (i: number) => (picked(i) ? t.accent : t.panel)
  const ink = (i: number) => (picked(i) ? '#ffffff' : t.text)
  const radius = (h: number) => ({ soft: 16, pill: h / 2, square: 2 })[s.shape]
  const label = (i: number) => (s.numbers ? `${i + 1}. ` : '') + steps[i].title

  /** A step: box, title and detail, centred in it. */
  function node(i: number, x: number, y: number, w: number, h: number) {
    const chars = Math.max(6, Math.floor((w - 20) / 10))
    // a short box has one line, so the detail joins the title
    const short = h < 56
    const full = wrap(
      short && steps[i].detail ? `${label(i)} · ${steps[i].detail}` : label(i),
      chars
    )
    const title = full.slice(0, short ? 1 : 2)
    if (full.length > title.length) title[title.length - 1] += '…'
    const room = !short && (title.length === 1 || h > 90)
    const more = room && steps[i].detail ? wrap(steps[i].detail, chars + 3) : []
    const detail = more.slice(0, h > 100 ? 2 : 1)
    if (more.length > detail.length) detail[detail.length - 1] += '…'
    let ty = y + h / 2 - (title.length * 21 + detail.length * 18) / 2 + 16
    let out = rect(x, y, w, h, fill(i), radius(h), `stroke="${t.accent}" stroke-width="3"`)
    for (const row of title) {
      out += text(x + w / 2, ty, clip(row, chars + 1), ink(i), 18, 'middle')
      ty += 21
    }
    for (const row of detail) {
      out += text(x + w / 2, ty, row, ink(i), 14, 'middle', 400)
      ty += 18
    }
    return enter('pop', i * 0.45, out)
  }

  /** A moving dashed line with an arrow head. */
  function arrow(i: number, x1: number, y1: number, x2: number, y2: number) {
    const a = Math.atan2(y2 - y1, x2 - x1)
    const wing = (turn: number) =>
      `${(x2 - 12 * Math.cos(a + turn)).toFixed(1)} ${(y2 - 12 * Math.sin(a + turn)).toFixed(1)}`
    return enter(
      'draw',
      i * 0.45 + 0.3,
      `<path class="ia-flow" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${t.accent}" stroke-width="4" stroke-dasharray="8 8" fill="none"/><path d="M${wing(0.5)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${wing(-0.5)}" stroke="${t.accent}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    )
  }

  if (s.layout === 'row') {
    const cols = n <= 4 ? n : Math.ceil(n / 2)
    const gap = 44
    const w = Math.min(240, (864 - (cols - 1) * gap) / cols)
    const left = 480 - (cols * w + (cols - 1) * gap) / 2
    const two = n > cols
    const h = 130
    // the second row runs right to left, so the path never jumps back
    const at = (i: number) => {
      const row = i < cols ? 0 : 1
      const col = row ? cols - 1 - (i - cols) : i
      return [left + col * (w + gap), two ? 170 + row * 220 : 270]
    }
    return doc(
      steps
        .map((_, i) => {
          const [x, y] = at(i)
          let link = ''
          if (i < n - 1) {
            const [nx, ny] = at(i + 1)
            link =
              ny !== y
                ? arrow(i, x + w / 2, y + h + 6, nx + w / 2, ny - 6)
                : nx > x
                  ? arrow(i, x + w + 6, y + h / 2, nx - 6, ny + h / 2)
                  : arrow(i, x - 6, y + h / 2, nx + w + 6, ny + h / 2)
          }
          return node(i, x, y, w, h) + link
        })
        .join('')
    )
  }

  if (s.layout === 'column') {
    const gap = n > 6 ? 14 : 24
    const h = Math.min(84, (450 - (n - 1) * gap) / n)
    const top = 345 - (n * h + (n - 1) * gap) / 2
    return doc(
      steps
        .map((_, i) => {
          const y = top + i * (h + gap)
          return (
            node(i, 240, y, 480, h) +
            (i < n - 1 ? arrow(i, 480, y + h + 2, 480, y + h + gap - 2) : '')
          )
        })
        .join('')
    )
  }

  if (s.layout === 'cycle') {
    const w = n > 6 ? 150 : 180
    const h = 70
    const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n
    const point = (a: number) => [480 + 300 * Math.cos(a), 345 + 185 * Math.sin(a)]
    return doc(
      `<ellipse cx="480" cy="345" rx="300" ry="185" fill="none" stroke="${t.soft}" stroke-width="10"/>` +
        steps
          .map((_, i) => {
            const mid = angle(i) + Math.PI / n
            const [ax, ay] = point(mid - 0.06)
            const [bx, by] = point(mid + 0.06)
            const [x, y] = point(angle(i))
            return (n > 1 ? arrow(i, ax, ay, bx, by) : '') + node(i, x - w / 2, y - h / 2, w, h)
          })
          .join('')
    )
  }

  if (s.layout === 'funnel') {
    const h = Math.min(100, 430 / n)
    const top = 345 - (n * h) / 2
    const half = (i: number) => 380 - (i * 250) / n
    return doc(
      steps
        .map((step, i) => {
          const y = top + i * h
          const shade = picked(i) ? t.accent2 : t.accent
          const line = label(i) + (step.detail ? ` · ${step.detail}` : '')
          return enter(
            'pop',
            i * 0.4,
            `<path d="M${480 - half(i)} ${y}H${480 + half(i)}L${480 + half(i + 1)} ${y + h - 6}H${480 - half(i + 1)}Z" fill="${shade}" opacity="${picked(i) ? 1 : (1 - (i * 0.45) / n).toFixed(2)}"/>` +
              text(
                480,
                y + h / 2 + 4,
                clip(line, Math.floor((half(i + 1) * 2) / 11)),
                picked(i) ? '#17181f' : '#ffffff',
                20,
                'middle'
              )
          )
        })
        .join('')
    )
  }

  const x = (i: number) => (n === 1 ? 480 : 110 + (i * 740) / (n - 1))
  const w = Math.min(190, n === 1 ? 190 : (740 / (n - 1)) * 1.7)
  return doc(
    enter('wide', 0, rect(60, 342, 840, 8, t.soft, 4)) +
      steps
        .map((_, i) => {
          const up = i % 2 === 0
          return (
            enter(
              'pop',
              i * 0.45,
              rect(x(i) - 2, up ? 284 : 346, 4, 62, t.accent, 2) +
                `<circle cx="${x(i)}" cy="346" r="14" fill="${picked(i) ? t.accent2 : t.accent}" stroke="${t.bg}" stroke-width="5"/>`
            ) + node(i, x(i) - w / 2, up ? 180 : 408, w, 104)
          )
        })
        .join('')
  )
}
