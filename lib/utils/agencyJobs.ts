// The four jobs on /agencies. One source for the explorer, the estimate, the
// brief form, the JSON-LD and the notification email, so a price changes in
// one place. Prices are STARTING prices for a standard scope; the page says the
// final fixed price is quoted in writing.

export type AgencyJobId = 'lp' | 'au' | 'sf' | 'ut'

export interface AgencyJob {
  id: AgencyJobId
  title: string
  tag: string
  /** What the agency sends, and what comes back. Shown as a plain one-liner. */
  send: string
  get: string
  /** One sentence a reader can repeat to their client. */
  pitch: string
  body: string
  gets: string[]
  fit: string
  price: number
  days: [number, number]
}

export const AGENCY_JOBS: AgencyJob[] = [
  {
    id: 'lp',
    title: 'Landing page build',
    tag: 'Figma to code · tracking-ready',
    send: 'An approved design',
    get: 'A live, fast page',
    pitch: 'Your design goes in. A fast page that reports cleanly comes out.',
    body: 'Your approved design becomes a fast, hand-coded page. Links, forms and events are set up so your client’s campaign data comes out clean.',
    gets: [
      'Hand-coded, with no page-builder plugins',
      'Built to the LCP, INP and CLS targets, not just a score',
      'Forms and UTM-safe links ready for GA4',
      'Keyboard support, visible labels, readable contrast',
    ],
    fit: 'your design is approved and it needs to go live without a page builder slowing it down.',
    price: 350,
    days: [5, 7],
  },
  {
    id: 'au',
    title: 'Speed audit',
    tag: 'Consulting · mobile-first · fixed fee',
    send: 'A site that feels slow',
    get: 'A ranked fix list',
    pitch: 'You find out why it is slow and what to fix first, in plain language.',
    body: 'Your client’s site is slow and nobody knows why. I measure it on mobile, find the real causes and send a ranked fix list your team, or I, can act on.',
    gets: [
      'Mobile tests in PageSpeed Insights and Lighthouse before anything changes',
      'A ranked list: what to fix first, and why',
      'A plain-language summary you can forward to your client',
      'A straight answer if the platform itself is the limit',
    ],
    fit: 'you need an answer and a plan, but not the fixing.',
    price: 120,
    days: [2, 3],
  },
  {
    id: 'sf',
    title: 'Speed fix',
    tag: 'Audit included · before and after',
    send: 'A slow client site',
    get: 'Fixes done, re-tested',
    pitch: 'The slow parts are fixed, and you can re-run the test yourself.',
    body: 'I do the fixing: oversized images, font loading, blocking scripts and layout shift. Then I re-test, so you have a before and after you can run yourself.',
    gets: [
      'Audit first, so only real causes are touched',
      'A before and after you can re-run yourself',
      'Changes handed over as a clear list, nothing hidden',
      'A note on anything that needs the platform or hosting',
    ],
    fit: 'a client site scores badly on phones or loses paid clicks before the page appears.',
    price: 300,
    days: [4, 6],
  },
  {
    id: 'ut',
    title: 'UTM and GA4 cleanup',
    tag: 'Naming rules · tested links',
    send: 'Reports split across rows',
    get: 'One row per campaign',
    pitch: 'One campaign shows up as one row, and everyone names links the same way.',
    body: 'One campaign, one row. I audit the live links, set one naming rule, fix the links and hand over the list.',
    gets: [
      'An audit of every live campaign link',
      'One naming rule your whole team can follow',
      'The fixed links as a CSV, each one tested',
      'A one-page naming guide',
    ],
    fit: 'reports show the same campaign split across several rows.',
    price: 150,
    days: [2, 3],
  },
]

// Speed audit and speed fix overlap (the fix includes the audit), so picking
// one drops the other.
export const EXCLUSIVE: Partial<Record<AgencyJobId, AgencyJobId>> = { au: 'sf', sf: 'au' }

export function totals(ids: AgencyJobId[]) {
  const jobs = AGENCY_JOBS.filter((j) => ids.includes(j.id))
  return {
    jobs,
    price: jobs.reduce((a, j) => a + j.price, 0),
    lo: jobs.reduce((a, j) => a + j.days[0], 0),
    hi: jobs.reduce((a, j) => a + j.days[1], 0),
  }
}

// ── UTM link check (the "try it first" tool) ──────────────────────────────────

export type Severity = 'fix' | 'warn' | 'ok'
export interface LinkFinding {
  level: Severity
  title: string
  detail: string
}

export function checkLink(raw: string): { findings: LinkFinding[]; fixed: string | null } {
  let u: URL
  try {
    u = new URL(raw.trim())
  } catch {
    return {
      findings: [
        {
          level: 'fix',
          title: 'Not a valid link',
          detail: 'Start with https:// and a full address.',
        },
      ],
      fixed: null,
    }
  }
  const p = u.searchParams
  const keys = ['utm_source', 'utm_medium', 'utm_campaign'] as const
  const out: LinkFinding[] = []
  if (!p.get('utm_source'))
    out.push({
      level: 'fix',
      title: 'utm_source is missing',
      detail: 'GA4 cannot tell where the visit came from.',
    })
  if (!p.get('utm_medium'))
    out.push({
      level: 'fix',
      title: 'utm_medium is missing',
      detail: 'GA4 channel grouping depends on it.',
    })
  if (!p.get('utm_campaign'))
    out.push({
      level: 'warn',
      title: 'utm_campaign is missing',
      detail: 'The visit has no campaign name in reports.',
    })
  for (const k of keys) {
    const v = p.get(k)
    if (v && /[A-Z]/.test(v))
      out.push({
        level: 'warn',
        title: `${k}="${v}" has capital letters`,
        detail:
          'GA4 treats Spring_Sale and spring_sale as different values, so one campaign becomes two rows.',
      })
    if (v && /\s/.test(v))
      out.push({
        level: 'warn',
        title: `${k}="${v}" has a space`,
        detail: 'Spaces become %20 and get typed differently later. Use a hyphen.',
      })
  }
  if (!out.length)
    out.push({
      level: 'ok',
      title: 'No problems found',
      detail: 'Source, medium and campaign are present, lowercase and have no spaces.',
    })
  const f = new URL(u.toString())
  for (const k of keys) {
    const v = f.searchParams.get(k)
    if (v)
      f.searchParams.set(
        k,
        v
          .toLowerCase()
          .trim()
          .replace(/[\s_]+/g, '-')
      )
  }
  return { findings: out, fixed: decodeURIComponent(f.toString()) }
}
