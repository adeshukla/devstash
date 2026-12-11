import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { SCENES, BLANK, renderScene, cleanState, toValues } from '../../lib/lab/sceneArt.ts'

const parts = JSON.parse(readFileSync(new URL('../../lib/lab/sceneParts.json', import.meta.url)))

test('every scene draws in both themes with no unfilled slot', () => {
  for (const scene of Object.keys(SCENES))
    for (const theme of ['light', 'dark']) {
      const size = theme === 'light' ? 'square' : 'og'
      const svg = renderScene({ ...BLANK, scene, size }, parts, theme)
      assert.doesNotMatch(svg, /__I|__B|undefined|NaN/, `${scene} ${theme}`)
    }
})

test('a hostile link cannot put markup into the picture', () => {
  const bad = '"><script>alert(1)</script>'
  const values = {
    s: bad,
    th: bad,
    t: bad,
    c: JSON.stringify({ bg: bad }),
    p: JSON.stringify([{ hair: bad, skin: bad, pose: '__proto__' }]),
  }
  const svg = renderScene(
    cleanState((k) => values[k] ?? null, parts),
    parts,
    'dark'
  )
  assert.doesNotMatch(svg, /<script|undefined/)
})

test('edits survive a round trip through a share link', () => {
  const state = { ...BLANK, scene: 'launch', title: 'Ours', edits: [{ top: '#ff0000' }] }
  const values = toValues(state)
  const back = cleanState((k) => values[k] || null, parts)
  assert.deepEqual([back.scene, back.title, back.edits[0].top], ['launch', 'Ours', '#ff0000'])
})

test('every pose a visitor can pick can be drawn', () => {
  for (const pose of Object.keys(parts.pose)) {
    const svg = renderScene({ ...BLANK, edits: [{ pose }] }, parts, 'dark')
    assert.ok(!/undefined|NaN/.test(svg), pose)
  }
})

test('a script, added people and new words survive a share link', () => {
  const state = {
    ...BLANK,
    scene: 'lesson',
    added: 1,
    pace: 4,
    props: false,
    words: { 0: 'Plan <b>' },
    script: [{ p: 2, say: 'Hello "all" <script>' }],
    edits: [{ dx: 40, size: 1.2, act: 'nod' }],
  }
  const values = toValues(state)
  const back = cleanState((k) => values[k] || null, parts)
  assert.deepEqual(back.script, state.script)
  assert.deepEqual(
    [back.added, back.pace, back.props, back.edits[0]],
    [1, 4, false, state.edits[0]]
  )
  const svg = renderScene({ ...back, props: true }, parts, 'light')
  assert.ok(!/<script|<b>|undefined|NaN/.test(svg))
})

test('only the speaker gets a bubble at rest, and removed people say nothing', () => {
  const state = { ...BLANK, scene: 'lesson', motion: false }
  assert.equal(renderScene(state, parts, 'light').match(/class="ss-b\d" opacity="1"/g).length, 1)
  const gone = renderScene(
    { ...state, edits: [{ hidden: true }, { hidden: true }] },
    parts,
    'light'
  )
  assert.ok(!gone.includes('ss-b'))
})
