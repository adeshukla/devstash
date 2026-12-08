// workers/failover/index.mjs
//
// Cloudflare Worker that sits in front of devstash.me. Vercel stays the primary: every
// request goes there first. If Vercel answers with an error (the 402 "deployment paused"
// page, any 5xx) or does not answer in time, a page request is served from the static
// mirror on Cloudflare Pages instead (`pnpm build:mirror`, see docs/static-mirror.md).
//
// Rules:
// - Only GET and HEAD for pages fail over. A POST (contact form) or /api/ request cannot
//   be answered by a static copy, so it gets Vercel's own answer.
// - A normal 404 from Vercel is a real answer and is passed through, not failed over.
// - `FORCE_FAILOVER=1` (a Worker variable) serves the mirror for every page. Use it for a
//   drill; leave it unset otherwise.

const ORIGIN_TIMEOUT_MS = 8000

/** True when the origin's answer means "this host is not serving the site". */
export function isOriginFailure(res) {
  return (
    res.status === 402 ||
    res.status >= 500 ||
    res.headers.get('x-vercel-error') === 'DEPLOYMENT_DISABLED'
  )
}

/** Only requests a static copy can answer. */
export function canFailOver(request) {
  const { pathname } = new URL(request.url)
  return (request.method === 'GET' || request.method === 'HEAD') && !pathname.startsWith('/api/')
}

async function fetchOrigin(request, fetchImpl) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ORIGIN_TIMEOUT_MS)
  try {
    return await fetchImpl(request, { signal: ctrl.signal })
  } finally {
    clearTimeout(timer)
  }
}

async function fetchMirror(request, env, fetchImpl) {
  const url = new URL(request.url)
  const target = new URL(url.pathname + url.search, env.FALLBACK_ORIGIN)
  const res = await fetchImpl(
    new Request(target, {
      method: request.method,
      headers: { accept: request.headers.get('accept') ?? '*/*' },
      redirect: 'manual',
    })
  )
  const headers = new Headers(res.headers)
  headers.set('x-served-by', 'cloudflare-mirror')
  // Short cache: the mirror is a stopgap and the primary should win again quickly.
  headers.set('cache-control', 'public, max-age=60')
  const location = headers.get('location')
  if (location?.startsWith(env.FALLBACK_ORIGIN))
    headers.set('location', location.slice(env.FALLBACK_ORIGIN.length) || '/')
  return new Response(request.method === 'HEAD' ? null : res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  })
}

export async function handle(request, env, fetchImpl = fetch) {
  const failable = canFailOver(request)

  if (failable && env.FORCE_FAILOVER === '1') return fetchMirror(request, env, fetchImpl)

  let origin = null
  try {
    origin = await fetchOrigin(request.clone(), fetchImpl)
  } catch {
    // Timeout or network error: treated like a failure below.
  }
  if (origin && !isOriginFailure(origin)) return origin
  if (!failable)
    return origin ?? new Response('The site is temporarily unavailable.', { status: 503 })

  try {
    const mirror = await fetchMirror(request, env, fetchImpl)
    if (mirror.status < 500) return mirror
  } catch {
    // Mirror also down: fall through to whatever the origin said.
  }
  return origin ?? new Response('The site is temporarily unavailable.', { status: 503 })
}

const worker = { fetch: (request, env) => handle(request, env) }
export default worker
