import test from 'node:test'
import assert from 'node:assert/strict'
import { recentUrls } from '../../scripts/indexing/submit-indexnow.mjs'

test('IndexNow gets only URLs changed within the window', () => {
  const entry = (loc, lastmod) =>
    `<url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`
  const xml = [
    entry('https://x.test/new', '2026-12-23T00:00:00.000Z'),
    entry('https://x.test/old', '2026-10-31'),
    entry('https://x.test/undated'),
  ].join('\n')
  assert.deepEqual(recentUrls(xml, Date.parse('2026-12-26')), ['https://x.test/new'])
})
