import Link from 'next/link'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildOgImageUrl } from '@/lib/seo/ogImage'
import { buildAgencyServicesSchema } from '@/lib/schema/builders'
import { AGENCY_JOBS } from '@/lib/utils/agencyJobs'
import { H1_HEADLINE } from '@/lib/utils/typography'
import { Breadcrumb } from '@/components/layout'
import { JsonLd } from '@/components/seo/JsonLd'
import { AnswerSummary } from '@/components/ui/AnswerSummary'
import { Button, Reveal } from '@/components/ui'
import { StepSlider } from '@/components/ui/StepSlider'
import { Icon } from '@/components/icons/Icon'
import { FaqSection } from '@/components/sections/FaqSection'
import { AgencyProvider } from '@/components/sections/AgencyContext'
import { AgencyBrandWord, AgencyHeroLayers } from '@/components/sections/AgencyHeroLayers'
import { UtmCleaner, VitalsProbe } from '@/components/sections/AgencyProbes'
import { AgencyLifecycle } from '@/components/sections/AgencyLifecycle'
import '@/components/sections/AgencyScenes.css'
import { AgencyTry } from '@/components/sections/AgencyTry'
import { AgencyJobs } from '@/components/sections/AgencyJobs'
import { AgencyPlan } from '@/components/sections/AgencyPlan'
import { AgencyHours } from '@/components/sections/AgencyHours'
import { AgencyBrief } from '@/components/sections/AgencyBrief'

const title = 'White-Label Front-End Developer for Agencies'
const description =
  'White-label front-end developer in India for agencies: hand-coded landing pages, speed audits and fixes, and UTM and GA4 cleanup. Fixed quote within 24 hours.'

export const metadata: Metadata = buildMetadata({
  title,
  description,
  canonical: '/agencies',
  ogImage: buildOgImageUrl({ title, description, type: 'website' }),
})

const FACTS = [
  ['Works with', 'Agencies, consultants'],
  ['Delivery', 'White-label, your brand'],
  ['Pricing', 'Fixed, from $120'],
  ['Quote', 'In writing, 24 hours'],
  ['Calls', '8–11 pm IST'],
] as const

// The pitch, one plain line each. Short enough to repeat to a client.
const WHY = [
  ['Your name stays on it.', 'Files go out under your brand. Mine is not on the work.'],
  [
    'One price, before any work.',
    'A fixed quote in writing, so you can add your margin and sell it on.',
  ],
  ['One person, no hand-offs.', 'The person who reads your brief is the one who builds it.'],
  [
    'Nothing to unpick later.',
    'Hand-coded, no plugin stack, with a readme for whoever opens it next.',
  ],
] as const

const TERMS = [
  ['Payment', '50% to start, 50% on delivery'],
  ['Revisions', '2 rounds included'],
  ['NDA', 'Yes, send yours'],
  ['Ownership', 'Yours on final payment'],
  ['Credit', 'White-label, none to me'],
  ['Contact', 'Email, or Slack (tick it in the brief)'],
] as const

const FAQ = [
  {
    question: 'Do you work white-label?',
    answer:
      'Yes. The work goes out under your brand and my name is not on it. Files are handed over to you on final payment.',
  },
  {
    question: 'Can you fix my client’s WordPress or Shopify site?',
    answer:
      'It depends. I audit any site, and I fix what lives in the theme, images, fonts and scripts. If the limit is the platform or the hosting, I say so before you pay for fixes.',
  },
  {
    question: 'What do you need from us?',
    answer:
      'The design file or the live page, the goal and the deadline. For tracking jobs, a list of the live campaign links.',
  },
  {
    question: 'How do you handle the time difference?',
    answer:
      'Most of it is written: you send a brief, I reply in writing, by email, or by Slack if you tick it in the brief and I send the invite. Email stays the record. Calls are 8–11 pm IST, which is your morning in the US.',
  },
  {
    question: 'What if the client wants changes after handover?',
    answer:
      'Two revision rounds are in every quote. Anything beyond that, I quote first, so you can pass the cost on.',
  },
  {
    question: 'Do you sign an NDA?',
    answer: 'Yes. Send yours before you share the design and I will sign it.',
  },
  {
    question: 'How do you price?',
    answer:
      'Fixed per job, never hourly. The prices on this page are launch prices for my first 5 agency jobs, after which they go up. They are starting prices for a standard scope. The final price is in the quote, in writing, before work starts.',
  },
  {
    question: 'Do you guarantee a Lighthouse or Core Web Vitals score?',
    answer:
      'No. I build to Google’s “good” thresholds (LCP 2.5s, INP 200ms, CLS 0.1) and test before handover. If heavy third-party scripts such as chat widgets, ad tags or tag managers push a page over, I show you which ones and what they cost. Keeping them is your call.',
  },
]

const linkCls = 'text-ds-accent underline-offset-4 hover:underline'
const h2Cls =
  'text-ds-text mt-3 max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl'

/** Mono eyebrow with a section index, so the page reads as a numbered spec. */
function Eyebrow({ n, children }: { n: string; children: string }) {
  return (
    <p className="text-ds-accent font-mono text-sm">
      <span className="text-ds-muted mr-3">{n}</span>
      {children}
    </p>
  )
}

export default function AgenciesPage() {
  return (
    <AgencyProvider>
      <JsonLd data={buildAgencyServicesSchema(AGENCY_JOBS)} />

      {/* ── Hero ── */}
      <section className="border-ds-border border-b py-12 sm:py-16 lg:py-20">
        <div className="max-w-site mx-auto px-6">
          <Breadcrumb
            items={[
              { name: 'Home', url: 'https://devstash.me' },
              { name: 'Services', url: 'https://devstash.me/services' },
              { name: 'For agencies', url: 'https://devstash.me/agencies' },
            ]}
          />
          <div className="mt-8 grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <p className="text-ds-muted flex items-start gap-2 font-mono text-xs">
                <span
                  className="bg-ds-success mt-1 h-2 w-2 shrink-0 rounded-full"
                  aria-hidden="true"
                />
                Taking on agency and consultant work
              </p>
              <h1 className={`${H1_HEADLINE} mt-5`}>
                <span className="text-ds-muted mb-[0.14em] block text-[0.58em] font-semibold tracking-[-0.02em]">
                  Front-end developer for agencies
                </span>
                Landing pages, speed fixes &amp; clean tracking, under <AgencyBrandWord /> brand.
              </h1>
              <p className="text-ds-muted mt-6 max-w-xl text-base leading-relaxed sm:text-lg">
                You send the design or the slow page. I send back a fast, hand-coded result with
                tracking that reports cleanly. White-label, fixed price, quoted in 24 hours.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button href="#brief" size="lg">
                  Send a brief
                </Button>
                <Button href="#plan" variant="outline" size="lg">
                  See prices
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <span className="text-ds-muted font-mono text-xs">free tools:</span>
                <Link href="/lab/utm-builder" className={linkCls}>
                  UTM link builder
                </Link>
                <Link href="/lab" className={linkCls}>
                  All Lab tools
                </Link>
              </div>
            </div>

            <AgencyHeroLayers />
          </div>

          <dl className="border-ds-border mt-12 grid grid-cols-2 border-t sm:grid-cols-3 lg:grid-cols-5">
            {FACTS.map(([k, v], i) => (
              <div
                key={k}
                className={`border-ds-border py-4 pr-4 lg:border-l lg:pl-5 ${
                  i === 0 ? 'lg:border-l-0 lg:pl-0' : ''
                }`}
              >
                <dt className="text-ds-muted font-mono text-[11px] tracking-wide uppercase">{k}</dt>
                <dd className="text-ds-text mt-1 text-sm font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <AnswerSummary
        question="Does Adesh Shukla work with agencies?"
        facts={[
          { label: 'White-label, NDA ok' },
          { label: 'Fixed quote' },
          { label: 'Calls 8–11 pm IST' },
          { label: 'Send a brief', href: '#brief' },
        ]}
      >
        Yes. Adesh Shukla is a freelance front-end developer in India who works with agencies and
        consultants, white-label. He builds hand-coded landing pages, audits and fixes slow pages,
        and cleans up UTM and GA4 tracking. Every job gets a fixed quote in writing within 24 hours.
      </AnswerSummary>

      {/* ── Try it first ── */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="max-w-site mx-auto px-6">
          <Reveal>
            <Eyebrow n="01">Try it first</Eyebrow>
            <h2 className={h2Cls}>Does your client’s campaign link survive GA4?</h2>
            <p className="text-ds-muted mt-3 max-w-2xl leading-relaxed">
              Paste one live link. You get the problems in plain words and a fixed link, before you
              spend anything.
            </p>
          </Reveal>
          <div className="mt-10">
            <AgencyTry />
          </div>
        </div>
      </section>

      {/* ── Jobs ── */}
      <section className="border-ds-border border-t py-12 sm:py-16 lg:py-20">
        <div className="max-w-site mx-auto px-6">
          <Reveal>
            <Eyebrow n="02">What I do for your clients</Eyebrow>
            <h2 className={h2Cls}>You send one thing. You get one thing back.</h2>
          </Reveal>
          <div className="mt-10">
            <AgencyJobs />
          </div>
        </div>
      </section>

      {/* ── Why ── */}
      <section className="border-ds-border bg-ds-surface/50 border-t py-12 sm:py-16 lg:py-20">
        <div className="max-w-site mx-auto px-6">
          <div className="grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-16">
            <Reveal className="lg:sticky lg:top-24 lg:self-start">
              <Eyebrow n="03">Why agencies use me</Eyebrow>
              <h2 className={h2Cls}>Built so you can resell it without worry.</h2>
            </Reveal>
            <ul className="border-ds-border divide-ds-border divide-y border-y">
              {WHY.map(([head, sub], i) => (
                <Reveal as="li" key={head} delay={i * 70} className="list-none">
                  <div className="grid gap-1 py-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:gap-8">
                    <p className="text-ds-text text-lg font-semibold">{head}</p>
                    <p className="text-ds-muted leading-relaxed">{sub}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Every job ── */}
      <section className="border-ds-border border-t py-12 sm:py-16 lg:py-20">
        <div className="max-w-site mx-auto px-6">
          <Reveal>
            <Eyebrow n="04">Every job</Eyebrow>
            <h2 className={h2Cls}>The same standard on a small fix or a full page</h2>
          </Reveal>
          <div className="mt-10">
            <StepSlider
              labels={['Performance budget', 'Tracking links', 'Accessibility', 'Handover']}
              className="sm:grid-cols-1 lg:grid-cols-12"
            >
              <Reveal
                as="li"
                className="snap-item border-ds-border bg-ds-surface rounded-card list-none border p-5 sm:w-auto sm:p-8 lg:col-span-7"
              >
                <p className="text-ds-text text-sm font-medium">
                  Performance budget · where is your page?
                </p>
                <VitalsProbe />
              </Reveal>

              <Reveal
                as="li"
                delay={80}
                className="snap-item border-ds-border bg-ds-surface rounded-card list-none border p-5 sm:w-auto sm:p-8 lg:col-span-5"
              >
                <p className="text-ds-text text-sm font-medium">Tracking-ready links</p>
                <UtmCleaner />
                <p className="text-ds-muted mt-4 text-sm leading-relaxed">
                  Lowercase, hyphens, one rule for the whole team.
                </p>
              </Reveal>

              <Reveal
                as="li"
                delay={120}
                className="snap-item border-ds-border bg-ds-surface rounded-card list-none border p-5 sm:w-auto sm:p-8 lg:col-span-5"
              >
                <p className="text-ds-text text-sm font-medium">Accessible by default</p>
                <ul className="mt-4 flex flex-col gap-3">
                  {[
                    'Semantic HTML before ARIA',
                    'Everything reachable by keyboard',
                    'Visible labels and clear error messages',
                  ].map((t) => (
                    <li key={t} className="text-ds-muted flex gap-3 text-sm">
                      <Icon name="check" className="text-ds-success mt-0.5 h-4 w-4 shrink-0" />
                      {t}
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal
                as="li"
                delay={160}
                className="snap-item border-ds-border bg-ds-surface rounded-card list-none border p-5 sm:w-auto sm:p-8 lg:col-span-7"
              >
                <p className="text-ds-text text-sm font-medium">Handover, under your brand</p>
                <pre className="border-ds-border bg-ds-surface2 text-ds-muted mt-4 rounded-lg border p-4 font-mono text-[13px] leading-[1.9]">
                  {`offer-spring/
├ index.html
├ assets/
├ tracking-links.csv
└ README.md`}
                </pre>
              </Reveal>
            </StepSlider>
          </div>
        </div>
      </section>

      {/* ── Process ── */}
      <section className="border-ds-border border-t py-12 sm:py-16 lg:py-20">
        <div className="max-w-site mx-auto px-6">
          <Reveal>
            <Eyebrow n="05">How a job runs</Eyebrow>
            <h2 className={h2Cls}>A paper trail at every step, so nothing is a surprise</h2>
            <p className="text-ds-muted mt-3 max-w-2xl leading-relaxed">
              Each stage ends in a document you can forward to your client: a brief, a fixed quote,
              numbered invoices, a QA checklist and a handover readme.
            </p>
          </Reveal>
          <div className="mt-10">
            <AgencyLifecycle />
          </div>
        </div>
      </section>

      {/* ── Prices ── */}
      <section id="plan" className="border-ds-border scroll-mt-20 border-t py-12 sm:py-16 lg:py-20">
        <div className="max-w-site mx-auto px-6">
          <Reveal>
            <Eyebrow n="06">Prices</Eyebrow>
            <h2 className={h2Cls}>Pick the jobs. See the price before you write to me.</h2>
            <p className="text-ds-muted mt-3 max-w-2xl leading-relaxed">
              Launch prices for my first 5 agency jobs, then they go up. Starting prices for a
              standard scope: I confirm the final fixed price in writing within 24 hours, after I
              have seen the design or the page.
            </p>
          </Reveal>
          <div className="mt-10">
            <AgencyPlan />
          </div>
        </div>
      </section>

      {/* ── Hours and terms ── */}
      <section className="border-ds-border border-t py-12 sm:py-16 lg:py-20">
        <div className="max-w-site mx-auto px-6">
          <Reveal>
            <Eyebrow n="07">Hours and terms</Eyebrow>
            <h2 className={h2Cls}>I am in India. You still get a live overlap.</h2>
          </Reveal>
          <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
            <AgencyHours />
            <div className="border-ds-border bg-ds-surface rounded-card border p-5 sm:p-8">
              <p className="text-ds-text text-sm font-medium">Terms</p>
              <dl className="divide-ds-border mt-4 divide-y">
                {TERMS.map(([k, v]) => (
                  <div
                    key={k}
                    className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                  >
                    <dt className="text-ds-muted text-sm">{k}</dt>
                    <dd className="text-ds-text text-sm sm:text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <FaqSection items={FAQ} intro="Straight answers before you write." />

      {/* ── Brief ── */}
      <section
        id="brief"
        className="border-ds-border scroll-mt-20 border-t py-12 sm:py-16 lg:py-20"
      >
        <div className="max-w-site mx-auto px-6">
          <div className="grid items-start gap-10 lg:grid-cols-[5fr_6fr] lg:gap-16">
            <Reveal>
              <Eyebrow n="08">Send a brief</Eyebrow>
              <h2 className={h2Cls}>Tell me the job. Get a fixed quote within 24 hours.</h2>
              <p className="text-ds-muted mt-3 max-w-md leading-relaxed">
                Three short questions. Nothing to sign and no call needed.
              </p>
              <ol className="border-ds-border mt-8 border-t">
                {[
                  ['I read your brief', 'The same day, in my morning.'],
                  ['You get a fixed quote', 'Scope, price and date, in writing.'],
                  ['You approve, I start', '50% to begin. You see progress as it goes.'],
                ].map(([head, sub], i) => (
                  <li
                    key={head}
                    className="border-ds-border grid grid-cols-[36px_1fr] border-b py-4"
                  >
                    <span className="text-ds-accent font-mono text-sm">0{i + 1}</span>
                    <span>
                      <b className="text-ds-text block font-semibold">{head}</b>
                      <span className="text-ds-muted text-sm">{sub}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Reveal>
            <AgencyBrief />
          </div>
        </div>
      </section>
    </AgencyProvider>
  )
}
