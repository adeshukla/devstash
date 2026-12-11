import { test } from 'node:test'
import assert from 'node:assert/strict'
import { THEMES } from '../../lib/lab/sceneArt.ts'
import {
  CHART_BLANK,
  CHART_KINDS,
  CHART_PRESETS,
  cleanChart,
  parseRows,
  renderChart,
} from '../../lib/lab/chartArt.ts'
import { FLOW_BLANK, FLOW_PRESETS, LAYOUTS, cleanFlow, renderFlow } from '../../lib/lab/flowArt.ts'
import { DEVICES, MOCK_BLANK, cleanMock, renderMock } from '../../lib/lab/mockupArt.ts'

const t = THEMES.light
const sound = (svg, label) => assert.ok(!/<script|undefined|NaN|Infinity/.test(svg), label)
const hostile = '"><script>alert(1)</script>'

test('rows are read from typed or pasted text', () => {
  assert.deepEqual(parseRows('Jan, 120\nFeb\t1,200\nMar: ₹90\nApr; 45%\nnot a row\nMay, -3'), [
    { label: 'Jan', value: 120 },
    { label: 'Feb', value: 1200 },
    { label: 'Mar', value: 90 },
    { label: 'Apr', value: 45 },
    { label: 'May', value: 0 },
  ])
})

test('every chart type draws every preset, one row, zeros and nothing', () => {
  for (const kind of Object.keys(CHART_KINDS)) {
    for (const patch of Object.values(CHART_PRESETS))
      sound(renderChart({ ...CHART_BLANK, ...patch, kind }, t), kind)
    for (const data of ['', 'A, 5', 'A, 0\nB, 0', `${hostile}, 3`])
      sound(renderChart({ ...CHART_BLANK, kind, data }, t), `${kind} ${data}`)
  }
})

test('every diagram layout draws from one to eight steps', () => {
  for (const layout of Object.keys(LAYOUTS)) {
    for (const patch of Object.values(FLOW_PRESETS))
      sound(renderFlow({ ...FLOW_BLANK, ...patch, layout }, t), layout)
    for (let n = 0; n <= 8; n++)
      sound(
        renderFlow({ ...FLOW_BLANK, layout, steps: Array(n).fill(hostile).join('\n') }, t),
        `${layout} ${n}`
      )
  }
})

test('every device draws, with and without a screenshot', () => {
  const shot = { src: 'data:image/jpeg;base64,AAAA', width: 800, height: 3000 }
  for (const device of Object.keys(DEVICES)) {
    sound(renderMock({ ...MOCK_BLANK, device, url: hostile, title: hostile }, t, null), device)
    assert.ok(renderMock({ ...MOCK_BLANK, device }, t, shot).includes('<image'), device)
  }
})

test('saved states and links are checked', () => {
  const wild = JSON.stringify({
    kind: '__proto__',
    layout: 'x',
    device: 'y',
    size: 'z',
    zoom: 99,
    highlight: 1.5,
    colors: { bg: hostile },
  })
  assert.equal(cleanChart(wild).kind, 'bar')
  assert.equal(cleanFlow(wild).highlight, 0)
  assert.equal(cleanMock(wild).zoom, 1.15)
  assert.deepEqual(cleanChart(wild).colors, {})
  const state = { ...FLOW_BLANK, layout: 'cycle', title: 'Mine' }
  assert.deepEqual(cleanFlow(JSON.stringify(state)), state)
  assert.deepEqual(cleanChart('not json'), cleanChart('{}'))
})
