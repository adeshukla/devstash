// Invariants the content and SEO work depends on. Runs on the files, no server.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import matter from 'gray-matter'

const read = (dir) =>
  fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.mdx') || f.endsWith('.json'))
    .map((f) => ({ f, text: fs.readFileSync(`${dir}/${f}`, 'utf8') }))

const posts = read('content/blogs').map(({ f, text }) => ({ f, ...matter(text) }))
const projects = read('content/projects').map(({ f, text }) => ({ f, ...JSON.parse(text) }))

test('every post has FAQs, so the Quick answers section and FAQ markup exist', () => {
  for (const p of posts) assert.ok(p.data.faqs?.length >= 2, `${p.f} needs 2+ faqs`)
})

test('search titles fit: seoTitle <= 49, or the title itself fits with the brand suffix', () => {
  for (const p of posts) {
    const shown = p.data.seoTitle ?? p.data.title
    assert.ok(
      shown.length + 11 <= 62,
      `${p.f}: "${shown}" is ${shown.length + 11} chars in results`
    )
  }
})

test('descriptions are 120-160 chars', () => {
  for (const p of posts)
    assert.ok(p.data.description.length >= 120 && p.data.description.length <= 160, p.f)
})

test('every project has at most 3 cover stats and a case study', () => {
  for (const p of projects) {
    assert.ok((p.coverStats ?? []).length <= 3, `${p.slug} has too many cover stats`)
    assert.ok(p.caseStudy?.problem, `${p.slug} needs a case study`)
  }
})

test('robots.txt does not block render-critical /_next/ assets', () => {
  const robots = fs.readFileSync('app/robots.ts', 'utf8')
  assert.ok(!/disallow:\s*\[[^\]]*'\/_next\/'/.test(robots))
})

test('robots.ts blocks everything off the production domain', () => {
  const robots = fs.readFileSync('app/robots.ts', 'utf8')
  assert.ok(
    robots.includes("if (!isProductionSite) return { rules: [{ userAgent: '*', disallow: '/' }] }")
  )
})

import { extensions } from '../../content/metadata/extensions.ts'

test('extensions: unique slugs and ids, real install ids, SEO-sized summaries', () => {
  const slugs = new Set(extensions.map((e) => e.slug))
  const ids = new Set(extensions.map((e) => e.itemName))
  assert.equal(slugs.size, extensions.length)
  assert.equal(ids.size, extensions.length)
  for (const e of extensions) {
    assert.match(e.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/)
    assert.match(e.itemName, /^devstash\.[a-z-]+$/)
    assert.ok(e.features.length >= 4, `${e.slug}: features`)
    assert.ok(e.faqs.length >= 3, `${e.slug}: faqs`)
    assert.ok(
      e.metaDescription.length >= 130 && e.metaDescription.length <= 160,
      `${e.slug}: meta ${e.metaDescription.length}`
    )
    assert.ok(
      e.summary.length >= 120 && e.summary.length <= 330,
      `${e.slug}: summary ${e.summary.length}`
    )
  }
})
