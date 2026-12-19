'use client'

// "How a job runs" on /agencies. Six stages, each with the document the agency
// actually receives and the error it is there to prevent. Autoplays while in
// view (never under reduced motion) and stops the moment the visitor picks a
// stage. Figures come from AGENCY_JOBS, so a price change shows up here too.
// Everything shown is a labelled sample format, not a real client record.

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { AGENCY_JOBS } from '@/lib/utils/agencyJobs'
import { cn } from '@/lib/utils/cn'
import { StepSlider } from '@/components/ui/StepSlider'

const LP = AGENCY_JOBS.find((j) => j.id === 'lp') ?? AGENCY_JOBS[0]
const DEPOSIT = LP.price / 2
const usd = (n: number) => `$${n.toLocaleString('en-US')}`

const QA_CHECKS = [
  'LCP target 2.5s on mobile',
  'INP target 200ms, CLS target 0.1',
  'Whole page works by keyboard',
  'Forms submit and show errors clearly',
  'Campaign links resolve, lowercase UTMs',
  'GA4 events fire in DebugView',
]

function Doc({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="border-ds-border bg-ds-bg overflow-hidden rounded-lg border">
      <div className="border-ds-border bg-ds-surface2 flex items-center justify-between gap-3 border-b px-4 py-2">
        <span className="text-ds-muted truncate font-mono text-xs">{name}</span>
        <span className="text-ds-muted font-mono text-[11px]">sample format</span>
      </div>
      <div className="p-4 font-mono text-[13px] leading-relaxed sm:p-5">{children}</div>
    </div>
  )
}

function Line({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-0.5">
      <span className="text-ds-muted shrink-0">{k}</span>
      <span className={cn('text-right', strong ? 'text-ds-text font-semibold' : 'text-ds-text')}>
        {v}
      </span>
    </div>
  )
}

interface Stage {
  when: string
  title: string
  who: string
  body: string
  control: string
  doc: () => ReactNode
}

const STAGES: Stage[] = [
  {
    when: 'day 0',
    title: 'Brief',
    who: 'You send',
    body: 'The design or the page, the goal and the deadline. One message is enough, and the form below is the template.',
    control: 'Scope starts as writing. Nothing is agreed by call alone.',
    doc: () => (
      <Doc name="brief.txt">
        <Line k="job" v="Landing page build" />
        <Line k="source" v="Figma link, approved" />
        <Line k="goal" v="Lead form, GA4 tracked" />
        <Line k="deadline" v="your date" />
        <Line k="brand" v="white-label" />
      </Doc>
    ),
  },
  {
    when: 'within 24 hours',
    title: 'Fixed quote',
    who: 'I send',
    body: 'Scope, price and delivery date in writing, before any work starts. Add your margin and sell it on.',
    control: 'Anything outside the written scope gets its own quote, never a surprise line.',
    doc: () => (
      <Doc name="quote.pdf">
        <Line k="item" v={LP.title} />
        <Line k="scope" v="as in brief, 2 revision rounds" />
        <Line k="delivery" v={`${LP.days[0]}–${LP.days[1]} working days`} />
        <div className="border-ds-border my-2 border-t" />
        <Line k="fixed price" v={usd(LP.price)} strong />
      </Doc>
    ),
  },
  {
    when: 'on approval',
    title: 'Deposit invoice',
    who: 'I invoice',
    body: 'You approve the quote and get invoice 1 of 2, the 50% to start. Work begins when it clears.',
    control: 'One invoice per milestone, numbered in sequence, each tied to the quote.',
    doc: () => (
      <Doc name="INV-001 · 1 of 2">
        <Line k="bill to" v="Your agency" />
        <Line k="ref" v="quote, landing page" />
        <Line k="line" v="50% deposit" />
        <div className="border-ds-border my-2 border-t" />
        <Line k="amount due" v={`${usd(DEPOSIT)} USD`} strong />
        <Line k="status" v="due on approval" />
      </Doc>
    ),
  },
  {
    when: `${LP.days[0]}–${LP.days[1]} working days`,
    title: 'Build on staging',
    who: 'I build',
    body: 'Hand-coded, no plugin stack. You can see progress on a private staging link as it goes, not only at the end.',
    control: 'Every change is in version history, so any step can be reviewed or rolled back.',
    doc: () => (
      <Doc name="build log">
        <p className="text-ds-muted">$ staging ready, private link</p>
        <p className="text-ds-text">+ layout, mobile first</p>
        <p className="text-ds-text">+ form and tracked links</p>
        <p className="text-ds-text">+ images, fonts, scripts trimmed</p>
        <p className="text-ds-success">✓ ready for QA</p>
      </Doc>
    ),
  },
  {
    when: 'before you see it',
    title: 'QA gate',
    who: 'I test',
    body: 'Speed, accessibility and tracking are tested against set targets before you see the page. Anything that misses is fixed, or flagged to you in writing.',
    control:
      'The checklist is a gate, not a courtesy. Failing items go back into the build, or you are told which third-party script is the cause.',
    doc: () => (
      <Doc name="qa-checklist">
        <ul className="flex flex-col gap-1.5">
          {QA_CHECKS.map((c, i) => (
            <li
              key={c}
              className="animate-fade-up flex gap-2.5"
              style={{ animationDelay: `${i * 260}ms` }}
            >
              <span className="text-ds-success" aria-hidden="true">
                ✓
              </span>
              <span className="text-ds-text">{c}</span>
            </li>
          ))}
        </ul>
      </Doc>
    ),
  },
  {
    when: 'on delivery',
    title: 'Handover and final invoice',
    who: 'You receive',
    body: 'Files and a short readme, under your brand. Invoice 2 of 2 is the other 50%, and ownership is yours on final payment.',
    control: 'A readme and a file list mean whoever opens it next is not guessing.',
    doc: () => (
      <Doc name="INV-002 · 2 of 2">
        <p className="text-ds-text">offer-page/</p>
        <p className="text-ds-muted">├ index.html</p>
        <p className="text-ds-muted">├ assets/</p>
        <p className="text-ds-muted">├ tracking-links.csv</p>
        <p className="text-ds-muted">└ README.md</p>
        <div className="border-ds-border my-2 border-t" />
        <Line k="amount due" v={`${usd(LP.price - DEPOSIT)} USD`} strong />
      </Doc>
    ),
  },
]

export function AgencyLifecycle() {
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(true)
  const [seen, setSeen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Autoplay is the desktop tab layout only. Phones get a swipe slider, where
  // the visitor sets the pace.
  useEffect(() => {
    if (!auto || !seen) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(min-width: 1024px)').matches) return
    const t = window.setInterval(() => setI((n) => (n + 1) % STAGES.length), 3400)
    return () => window.clearInterval(t)
  }, [auto, seen])

  const pick = (n: number) => {
    setI(n)
    setAuto(false)
  }
  const onKey = (e: KeyboardEvent) => {
    const d =
      e.key === 'ArrowDown' || e.key === 'ArrowRight'
        ? 1
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
          ? -1
          : 0
    if (!d) return
    e.preventDefault()
    const n = (i + d + STAGES.length) % STAGES.length
    pick(n)
    document.getElementById(`lc-tab-${n}`)?.focus()
  }

  const s = STAGES[i]

  return (
    <div ref={root}>
      {/* phones and tablets: one slide per stage, the stage name and its
          document travel together, swipe or tap the bar to move */}
      <div className="lg:hidden">
        <StepSlider labels={STAGES.map((st) => st.title)}>
          {STAGES.map((st, n) => (
            <li
              key={st.title}
              className="snap-item border-ds-border bg-ds-surface rounded-card w-[88%] list-none border p-4"
            >
              <p className="text-ds-muted font-mono text-[11px] tracking-wide uppercase">
                stage {n + 1} · {st.when}
              </p>
              <p className="text-ds-text mt-1 text-lg font-semibold">{st.title}</p>
              <p className="text-ds-accent mt-3 font-mono text-xs tracking-wide uppercase">
                {st.who}
              </p>
              <p className="text-ds-muted mt-1 text-sm leading-relaxed">{st.body}</p>
              <div className="mt-4">{st.doc()}</div>
              <p className="text-ds-muted border-ds-border mt-4 border-l-2 pl-3 text-[13px] leading-relaxed">
                <span className="text-ds-text font-medium">What this prevents: </span>
                {st.control}
              </p>
            </li>
          ))}
        </StepSlider>
        <p className="text-ds-muted mt-1 font-mono text-xs">Swipe for the next stage →</p>
      </div>

      <div className="hidden gap-14 lg:grid lg:grid-cols-[5fr_7fr]">
        {/* stage list with a rail that fills to the active stage */}
        <div className="relative" role="tablist" aria-label="Job stages" onKeyDown={onKey}>
          <span
            className="bg-ds-border absolute top-3 bottom-3 left-[11px] w-px"
            aria-hidden="true"
          />
          <span
            className="bg-ds-accent absolute top-3 bottom-3 left-[11px] w-px origin-top transition-transform duration-500 ease-out motion-reduce:transition-none"
            style={{ transform: `scaleY(${i / (STAGES.length - 1)})` }}
            aria-hidden="true"
          />
          <ul className="flex flex-col">
            {STAGES.map((st, n) => {
              const done = n < i
              const on = n === i
              return (
                <li key={st.title}>
                  <button
                    type="button"
                    role="tab"
                    id={`lc-tab-${n}`}
                    aria-selected={on}
                    aria-controls="lc-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => pick(n)}
                    className={cn(
                      'group flex min-h-14 w-full items-start gap-4 rounded-lg py-3 pr-3 text-left transition-colors',
                      on ? 'bg-ds-surface' : 'hover:bg-ds-surface/60'
                    )}
                  >
                    <span
                      className={cn(
                        'relative z-10 mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 font-mono text-[10px] transition-colors',
                        on || done
                          ? 'border-ds-accent bg-ds-accent text-white'
                          : 'border-ds-border2 bg-ds-bg text-ds-muted'
                      )}
                    >
                      {done ? '✓' : n + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="text-ds-muted block font-mono text-[11px] tracking-wide uppercase">
                        {st.when}
                      </span>
                      <span
                        className={cn(
                          'block text-base font-semibold',
                          on ? 'text-ds-text' : 'text-ds-muted group-hover:text-ds-text'
                        )}
                      >
                        {st.title}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        {/* what happens, the document, and the error it prevents */}
        <div
          id="lc-panel"
          role="tabpanel"
          aria-labelledby={`lc-tab-${i}`}
          key={i}
          className="animate-fade-in"
        >
          <p className="text-ds-accent font-mono text-xs tracking-wide uppercase">{s.who}</p>
          <p className="text-ds-text mt-2 max-w-xl text-lg leading-relaxed">{s.body}</p>
          <div className="mt-6 max-w-xl">{s.doc()}</div>
          <p className="text-ds-muted border-ds-border mt-6 max-w-xl border-l-2 pl-4 text-sm leading-relaxed">
            <span className="text-ds-text font-medium">What this prevents: </span>
            {s.control}
          </p>
          <div className="mt-5 max-w-xl" aria-live="polite">
            <div className="bg-ds-border h-0.5 overflow-hidden rounded-full">
              {auto && seen ? (
                <i key={i} className="lc-run bg-ds-accent block h-full w-full origin-left" />
              ) : (
                <i className="bg-ds-border2 block h-full w-full origin-left" />
              )}
            </div>
            <div className="text-ds-muted mt-2 flex items-center justify-between gap-2 font-mono text-xs">
              <span>
                stage {i + 1} of {STAGES.length}
              </span>
              <span className="flex gap-2">
                {(
                  [
                    ['← prev', -1],
                    ['next →', 1],
                  ] as const
                ).map(([t, d]) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => pick((i + d + STAGES.length) % STAGES.length)}
                    className="border-ds-border hover:text-ds-text min-h-10 rounded-md border px-3 whitespace-nowrap transition-colors"
                  >
                    {t}
                  </button>
                ))}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
