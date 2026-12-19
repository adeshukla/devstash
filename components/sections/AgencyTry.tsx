'use client'

// "Try it first": a link checker that runs in the browser, beside a GA4 report
// that flips between messy and cleaned-up. The point is to show the problem an
// agency already has before asking them for anything.

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui'
import { Icon } from '@/components/icons/Icon'
import { cn } from '@/lib/utils/cn'
import { checkLink, type LinkFinding } from '@/lib/utils/agencyJobs'
import { trackEvent, ANALYTICS_EVENTS } from '@/lib/analytics/events'
import { goToBrief, useAgency } from './AgencyContext'
import './ProjectsExplorer.css'

const SAMPLE = 'https://client.com/offer?utm_source=Google&utm_medium=cpc&utm_campaign=Spring Sale'

const LEVEL: Record<LinkFinding['level'], { label: string; cls: string }> = {
  fix: { label: 'FIX', cls: 'bg-ds-error/15 text-ds-error' },
  warn: { label: 'WARN', cls: 'bg-ds-warning/15 text-ds-warning' },
  ok: { label: 'OK', cls: 'bg-ds-success/15 text-ds-success' },
}

// Counts from one number to another, easing out. Reduced motion jumps.
function Num({ to }: { to: number }) {
  const [n, setN] = useState(to)
  const from = useRef(to)
  useEffect(() => {
    const a = from.current
    if (a === to) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const t0 = performance.now()
    let raf = 0
    const step = (t: number) => {
      const k = reduce ? 1 : Math.min(1, (t - t0) / 900)
      setN(Math.round(a + (to - a) * (1 - (1 - k) ** 3)))
      if (k < 1) raf = requestAnimationFrame(step)
      else from.current = to
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [to])
  return <>{n}</>
}

function Report() {
  const [clean, setClean] = useState(false)
  const touched = useRef(false)
  const [visible, setVisible] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  // Flip by itself, but only while on screen and until the visitor takes over.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)), {
      threshold: 0.3,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!visible || touched.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => {
      if (!touched.current) setClean((c) => !c)
    }, 3800)
    return () => clearInterval(id)
  }, [visible])

  const rows = [
    { s: 'google', c: 'Spring_Sale', n: 412 },
    { s: 'Google', c: 'spring_sale', n: 287 },
    { s: 'google', c: 'spring sale', n: 96 },
  ]
  return (
    <div
      ref={box}
      className="border-ds-border bg-ds-surface rounded-card flex flex-col border p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-ds-muted font-mono text-xs">GA4 · Traffic acquisition · example data</p>
        <div
          role="group"
          aria-label="Report view"
          className="border-ds-border bg-ds-surface2 flex rounded-lg border p-0.5"
        >
          {(
            [
              [false, 'Before'],
              [true, 'After cleanup'],
            ] as const
          ).map(([v, label]) => (
            <button
              key={label}
              type="button"
              aria-pressed={clean === v}
              onClick={() => {
                touched.current = true
                setClean(v)
              }}
              className={cn(
                'rounded-md px-3 py-1 text-[13px] font-medium transition-colors',
                clean === v ? 'bg-ds-accent/15 text-ds-accent-strong' : 'text-ds-muted'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 font-mono text-[13px]">
        <div className="text-ds-muted border-ds-border grid grid-cols-[1fr_.6fr_1.3fr_.7fr] gap-2 border-b pb-2 text-xs">
          <span>source</span>
          <span>medium</span>
          <span>campaign</span>
          <span className="text-right">sessions</span>
        </div>
        {rows.map((r, i) => {
          const gone = clean && i > 0
          return (
            <div
              key={r.c}
              className={cn(
                'border-ds-border grid grid-cols-[1fr_.6fr_1.3fr_.7fr] gap-2 overflow-hidden border-b transition-all duration-500',
                gone ? 'max-h-0 border-transparent py-0 opacity-0' : 'max-h-12 py-2.5 opacity-100'
              )}
            >
              <span className={cn(!clean && 'text-ds-warning')}>{r.s.toLowerCase()}</span>
              <span>cpc</span>
              <span className={cn('break-all', !clean && 'text-ds-warning')}>
                {clean ? 'spring-sale' : r.c}
              </span>
              <span className="text-right tabular-nums">
                {i === 0 ? <Num to={clean ? 795 : 412} /> : r.n}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mt-auto flex flex-wrap items-baseline justify-between gap-2 pt-5">
        <p className="text-ds-muted text-sm" aria-live="polite">
          {clean
            ? 'One campaign, one row. Readable.'
            : 'One campaign, three rows. Nobody can read this.'}
        </p>
        <p className="text-ds-text font-mono text-sm font-semibold">795 sessions</p>
      </div>
    </div>
  )
}

export function AgencyTry() {
  const { carryLink, add } = useAgency()
  const [value, setValue] = useState(SAMPLE)
  const [result, setResult] = useState<ReturnType<typeof checkLink> | null>(null)
  const [copied, setCopied] = useState(false)

  function run() {
    const r = checkLink(value)
    setResult(r)
    setCopied(false)
    trackEvent(ANALYTICS_EVENTS.agencyAction, {
      action: 'link_checked',
      problems: r.findings.filter((f) => f.level !== 'ok').length,
    })
  }
  const bad = result?.findings.some((f) => f.level !== 'ok')

  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="border-ds-border bg-ds-surface rounded-card border p-5 sm:p-6">
        <label className="flex flex-col gap-1.5">
          <span className="text-ds-text text-[13px] font-medium">Paste a live campaign link</span>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && run()}
            inputMode="url"
            spellCheck={false}
            className="bg-ds-surface2 text-ds-text border-ds-border focus:border-ds-accent w-full rounded-lg border px-4 py-3 font-mono text-[13px] transition-colors outline-none"
          />
        </label>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="button" onClick={run}>
            Check this link
          </Button>
          <span className="text-ds-muted text-[13px]">Free. Runs in your browser.</span>
        </div>

        {!result && (
          <div className="border-ds-border mt-6 border-t pt-5">
            <p className="text-ds-text text-sm font-medium">What it checks</p>
            <ul className="text-ds-muted mt-3 flex flex-col gap-2 text-sm">
              {[
                'Source, medium and campaign are all there',
                'No capital letters that split one campaign into two rows',
                'No spaces that break when someone retypes the link',
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <Icon name="check" className="text-ds-success mt-0.5 h-4 w-4 shrink-0" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}

        <ul className="mt-5 flex flex-col gap-3" aria-live="polite">
          {result?.findings.map((f, i) => (
            <li
              key={f.title}
              className="pe-swap flex gap-3 text-sm"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <span
                className={cn(
                  'mt-0.5 h-fit shrink-0 rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold',
                  LEVEL[f.level].cls
                )}
              >
                {LEVEL[f.level].label}
              </span>
              <span>
                <b className="text-ds-text font-medium">{f.title}</b>
                <br />
                <span className="text-ds-muted text-[13.5px]">{f.detail}</span>
              </span>
            </li>
          ))}
        </ul>

        {result && (
          <div className="mt-5 flex flex-col gap-3">
            {bad && result.fixed && (
              <div className="border-ds-border bg-ds-surface2 rounded-lg border p-4">
                <p className="text-ds-muted font-mono text-xs">fixed link</p>
                <code className="text-ds-text mt-1.5 block font-mono text-[13px] break-all">
                  {result.fixed}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => {
                    void navigator.clipboard?.writeText(result.fixed ?? '').catch(() => {})
                    setCopied(true)
                  }}
                >
                  {copied ? 'Copied ✓' : 'Copy fixed link'}
                </Button>
              </div>
            )}
            <div className="border-ds-border bg-ds-surface2 rounded-lg border p-4">
              <p className="text-ds-text text-sm">
                {bad
                  ? 'That was one link. Want the whole account checked?'
                  : 'Clean link. Want every live campaign checked the same way?'}
              </p>
              <Button
                size="sm"
                className="mt-3"
                onClick={() => {
                  carryLink(value.trim())
                  add('ut')
                  goToBrief()
                }}
              >
                Send a brief with this link
              </Button>
            </div>
          </div>
        )}
      </div>

      <Report />
    </div>
  )
}
