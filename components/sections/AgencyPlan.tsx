'use client'

// Pick jobs, see the starting price. A "your margin" box lets an agency type
// what it would charge its own client, because that is the number it actually
// cares about. Nothing here is saved or sent.

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/utils/cn'
import { AGENCY_JOBS, totals } from '@/lib/utils/agencyJobs'
import { trackEvent, ANALYTICS_EVENTS } from '@/lib/analytics/events'
import { goToBrief, useAgency } from './AgencyContext'

const usd = (n: number) => `$${n.toLocaleString('en-US')}`

function Money({ to }: { to: number }) {
  const [n, setN] = useState(to)
  const from = useRef(to)
  useEffect(() => {
    const a = from.current
    if (a === to) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const t0 = performance.now()
    let raf = 0
    const step = (t: number) => {
      const k = reduce ? 1 : Math.min(1, (t - t0) / 450)
      setN(Math.round(a + (to - a) * k))
      if (k < 1) raf = requestAnimationFrame(step)
      else from.current = to
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [to])
  return <>{usd(n)}</>
}

export function AgencyPlan() {
  const { sel, toggle } = useAgency()
  const { jobs, price, lo, hi } = totals(sel)
  const [resale, setResale] = useState('')
  const resaleN = Number(resale.replace(/[^\d]/g, ''))
  const margin = resaleN - price

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_1fr]">
      <div className="flex flex-col gap-3" role="group" aria-label="Pick the jobs you need">
        {AGENCY_JOBS.map((j) => {
          const on = sel.includes(j.id)
          return (
            <button
              key={j.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                toggle(j.id)
                if (!on)
                  trackEvent(ANALYTICS_EVENTS.agencyAction, { action: 'job_added', job: j.id })
              }}
              className={cn(
                'ring-hover bg-ds-surface grid grid-cols-[24px_1fr_auto] items-center gap-4 rounded-xl border-[1.5px] p-4 text-left sm:p-5',
                on ? 'border-ds-accent bg-ds-surface2' : 'border-ds-border'
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'grid h-5 w-5 place-items-center rounded-md border-[1.5px] text-xs transition-colors',
                  on
                    ? 'bg-ds-accent border-ds-accent text-white'
                    : 'border-ds-border2 text-transparent'
                )}
              >
                ✓
              </span>
              <span>
                <b className="text-ds-text block font-semibold">{j.title}</b>
                <span className="text-ds-muted text-[13.5px]">
                  {j.send} → {j.get}
                </span>
              </span>
              <span className="text-ds-text text-right font-mono text-lg font-semibold">
                ${j.price}
                <small className="text-ds-muted block text-xs font-normal">
                  {j.days[0]}–{j.days[1]} days
                </small>
              </span>
            </button>
          )
        })}
        <p className="text-ds-muted text-[13.5px] leading-relaxed">
          A speed audit is part of a speed fix, so picking one swaps out the other.
        </p>

        {/* phones: the estimate is far below the list, so a live total sticks to the
            bottom of the screen while you pick, and jumps to the full estimate */}
        <a
          href="#estimate"
          className="border-ds-accent bg-ds-surface2 sticky bottom-3 z-20 flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 py-2 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.7)] lg:hidden"
          aria-label="Jump to your estimate"
        >
          <span className="text-ds-muted font-mono text-xs">
            {jobs.length ? `${jobs.length} picked` : 'tap jobs to add'}
          </span>
          <span className="text-ds-text font-mono text-lg font-semibold tabular-nums">
            <Money to={price} />
          </span>
          <span className="text-ds-accent-strong font-mono text-xs">estimate ↓</span>
        </a>
      </div>

      <aside
        id="estimate"
        className="border-ds-border bg-ds-surface rounded-card scroll-mt-20 border p-5 sm:p-6 lg:sticky lg:top-24"
      >
        <p className="text-ds-text text-sm font-medium">Your estimate</p>
        <div className="divide-ds-border mt-3 divide-y text-sm" aria-live="polite">
          {jobs.length ? (
            jobs.map((j) => (
              <div key={j.id} className="flex justify-between gap-4 py-2.5">
                <span className="text-ds-muted">{j.title}</span>
                <b className="text-ds-text font-mono font-medium">{usd(j.price)}</b>
              </div>
            ))
          ) : (
            <p className="text-ds-muted py-2.5">Pick one or more jobs to start.</p>
          )}
        </div>
        <div className="border-ds-border mt-2 flex items-end justify-between gap-4 border-t pt-4">
          <div>
            <p className="text-ds-muted font-mono text-xs">starting from</p>
            <p className="text-ds-text font-mono text-3xl font-semibold tabular-nums">
              <Money to={price} />
            </p>
          </div>
          <div className="text-right">
            <p className="text-ds-muted font-mono text-xs">time</p>
            <p className="text-ds-text font-mono text-lg font-semibold">
              {jobs.length ? `${lo}–${hi} days` : '–'}
            </p>
          </div>
        </div>

        <label className="border-ds-border mt-5 flex flex-col gap-1.5 border-t pt-4">
          <span className="text-ds-text text-[13px] font-medium">
            What would you charge your client? (optional)
          </span>
          <div className="relative">
            <span
              aria-hidden="true"
              className="text-ds-muted absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-sm"
            >
              $
            </span>
            <input
              value={resale}
              onChange={(e) => setResale(e.target.value)}
              inputMode="numeric"
              placeholder="e.g. 1500"
              className="bg-ds-surface2 text-ds-text border-ds-border focus:border-ds-accent w-full rounded-lg border py-2.5 pr-4 pl-8 font-mono text-sm outline-none"
            />
          </div>
        </label>
        {price > 0 && resaleN > 0 && (
          <p className="text-ds-muted mt-3 text-sm" aria-live="polite">
            {margin > 0 ? (
              <>
                You keep <b className="text-ds-success font-mono">{usd(margin)}</b> on this job.
              </>
            ) : (
              <>That is below my starting price, so there is no margin left.</>
            )}
          </p>
        )}

        <Button className="mt-5 w-full" onClick={goToBrief}>
          {jobs.length ? 'Send this as my brief' : 'Send a brief'}
        </Button>
        <p className="text-ds-muted mt-3 text-[13px] leading-relaxed">
          50% to start, 50% on delivery. 2 revision rounds included. The final price is confirmed in
          writing within 24 hours.
        </p>
      </aside>
    </div>
  )
}
