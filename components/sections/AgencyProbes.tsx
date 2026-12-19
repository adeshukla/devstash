'use client'

// Two small instruments for the "Every job" section. Both run on real rules
// (Google's published Core Web Vitals bands, the UTM hygiene rule used on
// this page), so there are no invented numbers. The vitals probe is a
// range input styled as a draggable marker, so keyboard and touch work.

import { useState } from 'react'
import { cn } from '@/lib/utils/cn'

type Vital = { name: string; good: number; poor: number; unit: string; step: number; note: string }

const VITALS: Vital[] = [
  { name: 'LCP', good: 2.5, poor: 4, unit: 's', step: 0.1, note: 'largest content painted' },
  { name: 'INP', good: 200, poor: 500, unit: 'ms', step: 10, note: 'tap to response' },
  { name: 'CLS', good: 0.1, poor: 0.25, unit: '', step: 0.01, note: 'layout shift' },
]

function zone(v: Vital, x: number) {
  if (x <= v.good) return 'good' as const
  if (x <= v.poor) return 'needs work' as const
  return 'poor' as const
}

export function VitalsProbe() {
  const [vals, setVals] = useState<number[]>(VITALS.map((v) => v.good * 1.5))
  return (
    <ul className="mt-5 flex flex-col gap-6">
      {VITALS.map((v, i) => {
        const max = v.poor * 1.5
        const x = vals[i]
        const z = zone(v, x)
        const goodPct = (v.good / max) * 100
        const poorPct = (v.poor / max) * 100
        return (
          <li key={v.name}>
            <div className="flex flex-col gap-0.5 font-mono text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <p className="text-ds-text">
                <span className="font-semibold">{v.name}</span>
                <span className="text-ds-muted"> · {v.note}</span>
              </p>
              <p
                className={cn(
                  'text-lg font-semibold whitespace-nowrap tabular-nums',
                  z === 'good'
                    ? 'text-ds-success'
                    : z === 'poor'
                      ? 'text-ds-error'
                      : 'text-ds-warning'
                )}
              >
                {Number(x.toFixed(2))}
                {v.unit} · {z}
              </p>
            </div>
            <div className="relative mt-3 h-8">
              <div className="absolute inset-x-0 top-3 flex h-2 overflow-hidden rounded-full">
                <span className="bg-ds-success h-full" style={{ width: `${goodPct}%` }} />
                <span
                  className="bg-ds-warning/70 h-full"
                  style={{ width: `${poorPct - goodPct}%` }}
                />
                <span className="bg-ds-error/60 h-full flex-1" />
              </div>
              <input
                type="range"
                min={0}
                max={max}
                step={v.step}
                value={x}
                aria-label={`${v.name} for your page`}
                onChange={(e) => setVals((a) => a.map((o, k) => (k === i ? +e.target.value : o)))}
                className="probe absolute inset-0 w-full cursor-grab active:cursor-grabbing"
              />
            </div>
          </li>
        )
      })}
      <li className="text-ds-muted text-sm leading-relaxed">
        Drag each marker to where your page sits today. Green is the limit I hold every page to.
      </li>
    </ul>
  )
}

/** Same rule as the UTM builder: lowercase, hyphens, no stray characters. */
const tidy = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export function UtmCleaner() {
  const [raw, setRaw] = useState('Spring Sale 2026!')
  const clean = tidy(raw)
  return (
    <div className="mt-4">
      <label className="text-ds-muted block font-mono text-xs" htmlFor="utm-raw">
        type a campaign name the way your team does
      </label>
      <input
        id="utm-raw"
        value={raw}
        onChange={(e) => setRaw(e.target.value.slice(0, 48))}
        className="border-ds-border2 bg-ds-surface2 text-ds-text focus-visible:border-ds-accent mt-1.5 min-h-10 w-full rounded-lg border px-3 font-mono text-sm outline-none"
      />
      <div className="border-ds-border bg-ds-surface2 mt-3 rounded-lg border p-4 font-mono text-[13px] leading-loose break-all">
        <span className="text-ds-error line-through decoration-1">utm_campaign={raw || '…'}</span>
        <br />
        <span className="text-ds-muted">utm_campaign=</span>
        <span className="text-ds-success">{clean || '…'}</span>
      </div>
    </div>
  )
}
