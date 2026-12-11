import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cleanCover, coverValues, coverFrame, COVER_BLANK } from '../../lib/lab/coverArt.ts'

test('a hostile cover link falls back to safe values', () => {
  const bad = '"><script>alert(1)</script>'
  const values = { a: '__proto__', th: bad, z: bad, c: JSON.stringify({ bg: bad }) }
  assert.deepEqual(
    cleanCover((k) => values[k] ?? null),
    COVER_BLANK
  )
})

test('a cover survives a round trip through a share link', () => {
  const state = { ...COVER_BLANK, art: 'qr-static', title: 'Scan me', colors: { bg: '#101010' } }
  const values = coverValues(state)
  assert.deepEqual(
    cleanCover((k) => values[k] || null),
    state
  )
})

test('the frame matches the chosen shape', () => {
  const square = coverFrame('square', '')
  assert.equal(square.w, square.h)
})

test('layout changes survive a link and are kept inside limits', () => {
  const state = {
    ...COVER_BLANK,
    scale: 1.4,
    subtitle: 'Part two',
    pattern: 'grid',
    words: { 1: 'Hi' },
  }
  const values = coverValues(state)
  assert.deepEqual(
    cleanCover((k) => values[k] || null),
    state
  )
  const wild = cleanCover((k) =>
    k === 'k' ? '{"scale":99,"pattern":"__proto__","speed":-4}' : null
  )
  assert.deepEqual([wild.scale, wild.pattern, wild.speed], [1.6, 'none', 0.25])
})
