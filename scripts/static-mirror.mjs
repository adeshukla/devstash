// scripts/static-mirror.mjs
//
// `pnpm build:mirror` — build this site as plain static files in out/, host them
// anywhere (Cloudflare Pages is free), and keep the same repo as the Vercel build.
//
// What the mirror cannot do: anything that needs a server. The /api routes (contact
// form, visit tracking, OG images, the AI pipeline, Lab tools that call a server) and
// the admin area are hidden for this build; the contact page shows an email link
// instead. Everything else — pages, blog, projects, the browser-only Lab tools,
// sitemap, robots, RSS — is built from the same content.
//
// Cloudflare Pages: build command `pnpm build:mirror`, output directory `out`.

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const hidden = ['api', 'admin'].map((n) => ({
  from: path.join(root, 'app', n),
  to: path.join(root, 'app', `_${n}`), // a leading underscore makes Next ignore the folder
}))

// Read the normal config (STATIC_EXPORT is not set here) for the rules to translate.
const { default: config } = await import(pathToFileURL(path.join(root, 'next.config.ts')).href)
// _redirects cannot match a query string, so rules with `has` stay Vercel-only.
const redirects = (config.redirects ? await config.redirects() : []).filter((r) => !r.has)
const headers = config.headers ? await config.headers() : []

// Undo a hide left behind by an interrupted run.
for (const { from, to } of hidden)
  if (fs.existsSync(to) && !fs.existsSync(from)) fs.renameSync(to, from)

let status = 1
try {
  for (const { from, to } of hidden) if (fs.existsSync(from)) fs.renameSync(from, to)
  // Stale generated types from a dev-server run still point at the hidden routes.
  fs.rmSync(path.join(root, '.next'), { recursive: true, force: true })
  fs.rmSync(path.join(root, 'out'), { recursive: true, force: true })
  status =
    spawnSync('pnpm', ['exec', 'next', 'build'], {
      stdio: 'inherit',
      shell: true,
      env: { ...process.env, STATIC_EXPORT: '1' },
    }).status ?? 1
} finally {
  for (const { from, to } of hidden) if (fs.existsSync(to)) fs.renameSync(to, from)
}
if (status !== 0) process.exit(status)

const code = (r) => (r.permanent ? 308 : 307)
fs.writeFileSync(
  path.join(root, 'out', '_redirects'),
  redirects.map((r) => `${r.source} ${r.destination} ${code(r)}`).join('\n') + '\n'
)
fs.writeFileSync(
  path.join(root, 'out', '_headers'),
  headers
    .map(
      (h) =>
        `${h.source.replace('/(.*)', '/*')}\n` +
        h.headers.map((x) => `  ${x.key}: ${x.value}`).join('\n')
    )
    .join('\n\n') + '\n'
)
console.log(
  `\nStatic mirror ready in out/ (${redirects.length} redirects, ${headers.length} header rule).`
)
