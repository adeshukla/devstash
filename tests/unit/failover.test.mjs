import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handle } from '../../workers/failover/index.mjs'

const env = { FALLBACK_ORIGIN: 'https://mirror.pages.dev' }
const req = (path = '/about', init) => new Request(`https://devstash.me${path}`, init)
// A fake network: Vercel answers `origin`, the mirror answers `mirror` (or throws).
const net =
  ({ origin, mirror }) =>
  async (r) => {
    const host = new URL(r.url).host
    if (host === 'devstash.me') {
      const o = typeof origin === 'function' ? await origin() : origin
      return o
    }
    return mirror ? mirror() : new Response('mirror', { status: 200 })
  }
const ok = () => new Response('vercel', { status: 200 })

test('serves Vercel when it is healthy', async () => {
  const res = await handle(req(), env, net({ origin: ok() }))
  assert.equal(await res.text(), 'vercel')
})

test('402 deployment-paused page fails over to the mirror', async () => {
  const paused = new Response('Payment required', {
    status: 402,
    headers: { 'x-vercel-error': 'DEPLOYMENT_DISABLED' },
  })
  const res = await handle(req(), env, net({ origin: paused }))
  assert.equal(await res.text(), 'mirror')
  assert.equal(res.headers.get('x-served-by'), 'cloudflare-mirror')
})

test('a 5xx or a thrown network error fails over', async () => {
  const a = await handle(req(), env, net({ origin: new Response('x', { status: 503 }) }))
  assert.equal(await a.text(), 'mirror')
  const b = await handle(req(), env, net({ origin: () => Promise.reject(new Error('down')) }))
  assert.equal(await b.text(), 'mirror')
})

test('a normal 404 from Vercel is passed through, not failed over', async () => {
  const res = await handle(req('/nope'), env, net({ origin: new Response('nf', { status: 404 }) }))
  assert.equal(res.status, 404)
  assert.equal(await res.text(), 'nf')
})

test('POST and /api/ never fail over', async () => {
  const paused = () => new Response('Payment required', { status: 402 })
  const post = await handle(
    req('/contact', { method: 'POST', body: 'x' }),
    env,
    net({ origin: paused() })
  )
  assert.equal(post.status, 402)
  const api = await handle(req('/api/track'), env, net({ origin: paused() }))
  assert.equal(api.status, 402)
})

test('if the mirror is also down, the origin answer is returned', async () => {
  const res = await handle(
    req(),
    env,
    net({
      origin: new Response('p', { status: 402 }),
      mirror: () => new Response('bad', { status: 502 }),
    })
  )
  assert.equal(res.status, 402)
})

test('FORCE_FAILOVER serves the mirror for pages without asking Vercel', async () => {
  let asked = false
  const res = await handle(req(), { ...env, FORCE_FAILOVER: '1' }, async (r) => {
    if (new URL(r.url).host === 'devstash.me') asked = true
    return new Response('mirror', { status: 200 })
  })
  assert.equal(await res.text(), 'mirror')
  assert.equal(asked, false)
})

test('mirror redirects stay on devstash.me', async () => {
  const paused = new Response('x', { status: 402 })
  const redirect = () =>
    new Response(null, {
      status: 308,
      headers: { location: 'https://mirror.pages.dev/lab/utm-builder/case-study' },
    })
  const res = await handle(
    req('/projects/utm-builder'),
    env,
    net({ origin: paused, mirror: redirect })
  )
  assert.equal(res.status, 308)
  assert.equal(res.headers.get('location'), '/lab/utm-builder/case-study')
})
