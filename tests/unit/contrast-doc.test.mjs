// Keeps the contrast table in docs/design/design-system.md (section 2.3) honest:
// every row is recomputed from the real tokens in app/globals.css (same WCAG
// formula as components/ui/HeroStage.tsx). Change a token and forget the doc,
// and this fails with the new number.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../../app/globals.css', import.meta.url), 'utf8')
const doc = readFileSync(new URL('../../docs/design/design-system.md', import.meta.url), 'utf8')

const vars = (block) =>
  Object.fromEntries(
    [...block.matchAll(/--color-ds-([\w-]+):\s*(#[0-9a-fA-F]{3,6})/g)].map((m) => [m[1], m[2]])
  )
const dark = vars(css.match(/@theme\s*\{([^}]*)\}/)[1])
const light = { ...dark, ...vars(css.match(/\n\[data-theme='light'\]\s*\{([^}]*)\}/)[1]) }

const rgb = (h) => {
  if (h.length === 4) h = '#' + [...h.slice(1)].map((c) => c + c).join('')
  return [1, 3, 5].map((n) => parseInt(h.slice(n, n + 2), 16))
}
const lum = (h) => {
  const [r, g, b] = rgb(h).map((v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
// the token at 10% over surface (how tinted badges are drawn)
const tint = (t, c) =>
  '#' +
  rgb(t[c])
    .map((v, i) =>
      Math.round(v * 0.1 + rgb(t.surface)[i] * 0.9)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')

// doc row label -> [foreground, background] resolved per theme
const ROWS = {
  'Text on page': (t) => [t.text, t.bg],
  'Text on surface': (t) => [t.text, t.surface],
  'Muted on page': (t) => [t.muted, t.bg],
  'Muted on surface': (t) => [t.muted, t.surface],
  'Muted on surface2': (t) => [t.muted, t['surface2']],
  'Accent text on page': (t) => [t.accent, t.bg],
  'Accent-strong text on accent/10 tint': (t) => [t['accent-strong'], tint(t, 'accent')],
  'Raw accent on accent/10 tint': (t) => [t.accent, tint(t, 'accent')],
  'White on CTA': (t) => ['#ffffff', t.cta],
  'White on raw accent': (t) => ['#ffffff', t.accent],
  'Success on success/10 tint': (t) => [t.success, tint(t, 'success')],
  'Border on page': (t) => [t.border, t.bg],
  'Border2 on page': (t) => [t.border2, t.bg],
}

// longest prefix wins ('Muted on surface2' must not match 'Muted on surface')
const rowKey = (label) =>
  Object.keys(ROWS)
    .filter((k) => label.startsWith(k))
    .sort((a, b) => b.length - a.length)[0]

const table = doc.slice(doc.indexOf('### 2.3 Contrast'), doc.indexOf('### 2.4'))
const rows = [...table.matchAll(/^\|\s*(.+?)\s*\|\s*([\d.]+)\s*\|\s*([\d.]+)\s*\|$/gm)].filter(
  (m) => m[1] !== 'Pair'
)

test('every contrast row in design-system.md is recognised', () => {
  assert.ok(rows.length >= 10, 'contrast table not found')
  for (const [, label] of rows) {
    assert.ok(rowKey(label), `unknown row "${label}": add it to ROWS in this test`)
  }
})

test('documented contrast numbers match the tokens in globals.css', () => {
  const bad = []
  for (const [, label, d, l] of rows) {
    const fn = ROWS[rowKey(label)]
    for (const [name, theme, doced] of [
      ['dark', dark, d],
      ['light', light, l],
    ]) {
      const got = ratio(...fn(theme)).toFixed(1)
      if (got !== Number(doced).toFixed(1))
        bad.push(`${label} (${name}): doc says ${doced}, tokens give ${got}`)
    }
  }
  assert.deepEqual(bad, [])
})

test('UI text pairs stay at AA (4.5:1) in both themes', () => {
  for (const [name, theme] of [
    ['dark', dark],
    ['light', light],
  ]) {
    for (const k of [
      'Text on page',
      'Muted on page',
      'Muted on surface',
      'White on CTA',
      'Accent-strong text on accent/10 tint',
    ]) {
      const r = ratio(...ROWS[k](theme))
      assert.ok(r >= 4.5, `${k} (${name}) is ${r.toFixed(2)}, below 4.5`)
    }
  }
})
