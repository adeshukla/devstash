// The charts tab: rows of "label, number" drawn as a chart.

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
import type { Colors } from './sceneArt.ts'

export const CHART_KINDS = {
  bar: 'Columns',
  hbar: 'Bars',
  line: 'Line',
  donut: 'Donut',
  stats: 'Big numbers',
} as const

export interface ChartState extends BaseArt {
  kind: keyof typeof CHART_KINDS
  data: string
  prefix: string
  suffix: string
  values: boolean
  highlight: boolean
}

export const CHART_BLANK: ChartState = {
  ...BASE,
  title: 'Monthly sales',
  subtitle: '',
  kind: 'bar',
  data: 'Jan, 120\nFeb, 150\nMar, 135\nApr, 190\nMay, 230\nJun, 260',
  prefix: '',
  suffix: '',
  values: true,
  highlight: true,
}

export const CHART_PRESETS: Record<string, Partial<ChartState>> = {
  'Monthly sales': {},
  'Traffic sources': {
    kind: 'donut',
    title: 'Where visitors come from',
    data: 'Search, 46\nDirect, 24\nSocial, 18\nEmail, 12',
    suffix: '%',
  },
  'Survey results': {
    kind: 'hbar',
    title: 'What people asked for',
    data: 'Dark mode, 64\nExport to PDF, 48\nTeam accounts, 31\nMobile app, 27\nIntegrations, 19',
  },
  Growth: {
    kind: 'line',
    title: 'Users over time',
    data: 'Q1, 400\nQ2, 900\nQ3, 1500\nQ4, 2600',
  },
  'Key numbers': {
    kind: 'stats',
    title: 'This year',
    data: 'Projects, 24\nClients, 11\nOn time, 96',
  },
}

export interface Row {
  label: string
  value: number
}

/** "Label, 1,200" per line. Tabs and semicolons work too, so a pasted sheet is read. */
export function parseRows(data: string): Row[] {
  return data
    .split('\n')
    .flatMap((line): Row[] => {
      const m = line
        .trim()
        .match(/^(.*?)\s*[\t;,:|]\s*[^\d-]{0,3}(-?\d[\d, ]*(?:\.\d+)?)\s*[^\d]{0,3}$/)
      if (!m) return []
      // numbers below zero cannot be drawn here, so they show as zero
      return [{ label: m[1], value: Math.max(0, Number(m[2].replace(/[, ]/g, ''))) }]
    })
    .slice(0, 10)
}

export function cleanChart(json: string | null): ChartState {
  const raw = readRaw(json)
  if (!json) return CHART_BLANK
  return {
    ...cleanBase(raw, CHART_BLANK),
    kind: key(raw.kind, CHART_KINDS, CHART_BLANK.kind),
    data: str(raw.data, CHART_BLANK.data, 600),
    prefix: str(raw.prefix, '', 4),
    suffix: str(raw.suffix, '', 8),
    values: bool(raw.values, true),
    highlight: bool(raw.highlight, true),
  }
}

const EXTRA = [
  '#10b981',
  '#8b5cf6',
  '#ef4444',
  '#06b6d4',
  '#ec4899',
  '#84cc16',
  '#f97316',
  '#64748b',
]

export function renderChart(s: ChartState, t: Colors) {
  const rows = parseRows(s.data)
  const doc = (body: string) => svgDoc(s, t, s.title || 'Chart', body)
  if (!rows.length)
    return doc(text(480, 320, 'Add a line like: January, 120', t.text, 24, 'middle'))

  const max = Math.max(...rows.map((r) => r.value)) || 1
  const total = rows.reduce((sum, r) => sum + r.value, 0) || 1
  const shown = (v: number) => `${s.prefix}${v.toLocaleString('en-US')}${s.suffix}`
  const tone = (r: Row) => (s.highlight && r.value === max ? t.accent2 : t.accent)
  const n = rows.length

  if (s.kind === 'bar') {
    const slot = 864 / n
    const w = Math.min(96, slot * 0.64)
    return doc(
      rect(48, 520, 864, 3, t.text, 1) +
        rows
          .map((r, i) => {
            const x = 48 + i * slot + (slot - w) / 2
            const h = (r.value / max) * 350
            return (
              enter('grow', i * 0.12, rect(x, 520 - h, w, h, tone(r), 6)) +
              (s.values
                ? enter(
                    'pop',
                    0.4 + i * 0.12,
                    text(
                      x + w / 2,
                      508 - h,
                      shown(r.value),
                      t.text,
                      Math.min(20, slot / 5),
                      'middle'
                    )
                  )
                : '') +
              text(x + w / 2, 550, clip(r.label, Math.floor(slot / 9)), t.text, 16, 'middle', 400)
            )
          })
          .join('')
    )
  }

  if (s.kind === 'hbar') {
    const step = Math.min(70, 440 / n)
    return doc(
      rows
        .map((r, i) => {
          const y = 128 + i * step
          const w = (r.value / max) * 520
          return (
            text(260, y + step * 0.5, clip(r.label, 22), t.text, 17, 'end', 400) +
            rect(276, y + step * 0.18, 520, step * 0.5, t.soft, 6) +
            enter('wide', i * 0.12, rect(276, y + step * 0.18, w, step * 0.5, tone(r), 6)) +
            (s.values ? text(810, y + step * 0.55, shown(r.value), t.text, 18) : '')
          )
        })
        .join('')
    )
  }

  if (s.kind === 'line') {
    const x = (i: number) => (n === 1 ? 480 : 90 + (i * 780) / (n - 1))
    const y = (v: number) => 500 - (v / max) * 330
    const path = rows
      .map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(r.value).toFixed(1)}`)
      .join('')
    return doc(
      [0, 1, 2, 3].map((k) => rect(60, 170 + k * 110, 840, 2, t.soft, 1)).join('') +
        enter(
          'draw',
          0.1,
          `<path d="${path}L${x(n - 1)} 500L${x(0)} 500Z" fill="${t.soft}" opacity=".7"/>`
        ) +
        enter(
          'wide',
          0.2,
          `<path d="${path}" fill="none" stroke="${t.accent}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`
        ) +
        rows
          .map(
            (r, i) =>
              enter(
                'pop',
                0.4 + i * 0.15,
                `<circle cx="${x(i).toFixed(1)}" cy="${y(r.value).toFixed(1)}" r="9" fill="${tone(r)}" stroke="${t.bg}" stroke-width="4"/>` +
                  (s.values
                    ? text(x(i), y(r.value) - 20, shown(r.value), t.text, 17, 'middle')
                    : '')
              ) + text(x(i), 540, clip(r.label, Math.floor(780 / n / 9)), t.text, 16, 'middle', 400)
          )
          .join('')
    )
  }

  const palette = [t.accent, t.accent2, ...EXTRA]
  if (s.kind === 'donut') {
    let start = 0
    return doc(
      `<circle cx="280" cy="340" r="160" fill="none" stroke="${t.soft}" stroke-width="64"/>` +
        rows
          .map((r, i) => {
            const share = (r.value / total) * 100
            const arc = enter(
              'draw',
              i * 0.25,
              `<circle cx="280" cy="340" r="160" fill="none" stroke="${palette[i]}" stroke-width="64" pathLength="100" stroke-dasharray="${share.toFixed(2)} ${(100 - share).toFixed(2)}" stroke-dashoffset="${(-start).toFixed(2)}" transform="rotate(-90 280 340)"/>`
            )
            start += share
            const y = 340 - (n * 38) / 2 + i * 38
            return (
              arc +
              enter(
                'pop',
                0.2 + i * 0.25,
                rect(520, y, 22, 22, palette[i], 5) +
                  text(556, y + 18, clip(r.label, 22), t.text, 19, 'start', 400) +
                  (s.values
                    ? text(
                        900,
                        y + 18,
                        s.suffix.trim() === '%'
                          ? shown(r.value)
                          : `${shown(r.value)} · ${Math.round(share)}%`,
                        t.text,
                        17,
                        'end'
                      )
                    : '')
              )
            )
          })
          .join('') +
        text(280, 345, shown(total), t.text, 34, 'middle') +
        text(280, 372, 'total', t.text, 15, 'middle', 400)
    )
  }

  const cards = rows.slice(0, 4)
  const w = (864 - (cards.length - 1) * 24) / cards.length
  return doc(
    cards
      .map((r, i) => {
        const x = 48 + i * (w + 24)
        const big = shown(r.value)
        return enter(
          'pop',
          i * 0.3,
          rect(x, 210, w, 240, t.panel, 20) +
            rect(x + 24, 236, 48, 8, palette[i], 4) +
            text(
              x + w / 2,
              350,
              big,
              t.text,
              Math.min(72, (w - 30) / (big.length * 0.58)),
              'middle'
            ) +
            text(x + w / 2, 400, clip(r.label, Math.floor(w / 11)), t.text, 20, 'middle', 400)
        )
      })
      .join('')
  )
}
