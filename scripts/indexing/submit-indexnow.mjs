#!/usr/bin/env node
// scripts/indexing/submit-indexnow.mjs
//
// Notifies IndexNow-participating engines (Bing, Yandex, Seznam, Naver, …) of
// recently changed URLs only, so they re-crawl those fast. Resubmitting the whole
// sitemap on every deploy is what Bing Webmaster flags as "batch mode".
// Google does NOT participate in
// IndexNow — that's what the Search Console API submission (submit-sitemap.mjs)
// is for. The two are complementary; run both on deploy.
//
// No secret needed: the IndexNow key is public by design. It's committed as
// public/<key>.txt and served at https://devstash.me/<key>.txt, which is how the
// engines verify ownership. Dependency-free — parses the live sitemap and POSTs.

import { fileURLToPath } from 'node:url'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://devstash.me'
const SITEMAP_URL = process.env.SITEMAP_URL || `${SITE_URL}/sitemap.xml`
const ENDPOINT = 'https://api.indexnow.org/indexnow'

// Must match the committed public/<KEY>.txt filename + contents.
const KEY = process.env.INDEXNOW_KEY || 'f95369590574e898cd8babd91dfdb6d9'

const MAX_URLS = 10000 // IndexNow's per-request cap.

// Releases are batched, so a change can reach production days after its date.
const WINDOW_DAYS = 7

/** URLs whose sitemap <lastmod> is within the window. Pages with no lastmod are left out. */
export function recentUrls(xml, now = Date.now()) {
  const since = now - WINDOW_DAYS * 86_400_000
  const urls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].flatMap(([, entry]) => {
    const loc = entry.match(/<loc>\s*([^<\s]+)\s*<\/loc>/)?.[1]
    const lastmod = entry.match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/)?.[1]
    return loc && lastmod && Date.parse(lastmod) >= since ? [loc] : []
  })
  return [...new Set(urls)].slice(0, MAX_URLS)
}

async function readSitemapUrls() {
  const res = await fetch(SITEMAP_URL)
  if (!res.ok) throw new Error(`Could not fetch sitemap (${res.status}) at ${SITEMAP_URL}`)
  return recentUrls(await res.text())
}

async function main() {
  const host = new URL(SITE_URL).host

  const urlList = await readSitemapUrls()
  if (urlList.length === 0) {
    console.log(`↷ IndexNow skipped — no URL changed in the last ${WINDOW_DAYS} days.`)
    return
  }

  console.log(`→ Notifying IndexNow of ${urlList.length} URL(s) for ${host}…`)
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host,
      key: KEY,
      keyLocation: `${SITE_URL}/${KEY}.txt`,
      urlList,
    }),
  })

  // 200 = accepted, 202 = accepted/queued. Both are success.
  if (res.status === 200 || res.status === 202) {
    console.log(`✓ IndexNow accepted the submission (${res.status}).`)
    return
  }
  throw new Error(
    `IndexNow rejected the submission (${res.status}): ${(await res.text()).slice(0, 300)}`
  )
}

// Run only when executed, so the unit test can import recentUrls.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error('✗ IndexNow submission failed:', err.message)
    process.exit(1)
  })
}
