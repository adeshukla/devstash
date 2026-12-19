'use client'

// Call window: my clock and the visitor's city side by side, a 24-hour bar with
// a moving "now" marker, and whether calls are open right now. Calls are
// 8-11 pm IST, which is 14:30-17:30 UTC all year (India has no daylight saving),
// so the visitor's side is worked out with Intl and follows their own DST.

import { useState, useSyncExternalStore } from 'react'
import { cn } from '@/lib/utils/cn'

const CITIES = {
  'New York': 'America/New_York',
  Chicago: 'America/Chicago',
  'Los Angeles': 'America/Los_Angeles',
  London: 'Europe/London',
} as const
type City = keyof typeof CITIES

// One shared one-second tick. The server snapshot is 0, so the first paint
// shows placeholders and never disagrees with the server HTML.
function subscribe(cb: () => void) {
  const id = setInterval(cb, 1000)
  return () => clearInterval(id)
}
const snapshot = () => Math.floor(Date.now() / 1000)
const serverSnapshot = () => 0

const fmt = (tz: string, o: Intl.DateTimeFormatOptions, d: Date) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz, ...o }).format(d)

export function AgencyHours() {
  const [city, setCity] = useState<City>('New York')
  const sec = useSyncExternalStore(subscribe, snapshot, serverSnapshot)
  const ready = sec > 0
  const now = new Date(sec * 1000)
  const tz = CITIES[city]

  // Hour of day in India as a decimal, for the marker and the open/closed state.
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    })
      .formatToParts(now)
      .filter((p) => p.type !== 'literal')
      .map((p) => [p.type, Number(p.value)])
  )
  const h = ((parts.hour ?? 0) % 24) + (parts.minute ?? 0) / 60
  const open = ready && h >= 20 && h < 23

  const t = { hour: 'numeric', minute: '2-digit' } as const
  const today = new Date()
  const start = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 14, 30)
  )
  const end = new Date(start.getTime() + 3 * 36e5)

  return (
    <div className="border-ds-border bg-ds-surface rounded-card border p-5 sm:p-8">
      <p className="text-ds-text text-sm font-medium">Call window</p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
        {[
          {
            label: 'My time · IST',
            time: ready ? fmt('Asia/Kolkata', { ...t, hour12: false }, now) : '--:--',
            day: ready ? fmt('Asia/Kolkata', { weekday: 'long' }, now) : '',
          },
          {
            label: `Your time · ${city}`,
            time: ready ? fmt(tz, t, now) : '--:--',
            day: ready ? fmt(tz, { weekday: 'long' }, now) : '',
          },
        ].map((c) => (
          <div key={c.label} className="border-ds-border bg-ds-bg rounded-xl border p-3.5 sm:p-4">
            <p className="text-ds-muted font-mono text-[11.5px] tracking-wide uppercase">
              {c.label}
            </p>
            <p className="text-ds-text mt-1 font-mono text-xl font-semibold tracking-tight whitespace-nowrap tabular-nums sm:text-2xl">
              {c.time}
            </p>
            <p className="text-ds-muted text-[13px]">{c.day || ' '}</p>
          </div>
        ))}
      </div>

      <div role="group" aria-label="Your city" className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(CITIES) as City[]).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={city === c}
            onClick={() => setCity(c)}
            className={cn(
              'rounded-[10px] border-[1.5px] px-3 py-1 text-[13px] font-medium transition-colors',
              city === c
                ? 'border-ds-accent text-ds-accent-strong'
                : 'border-ds-border text-ds-text hover:border-ds-border2'
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div
        className="border-ds-border bg-ds-bg relative mt-11 h-11 rounded-[10px] border"
        aria-hidden="true"
      >
        <div className="bg-ds-accent absolute inset-y-0 left-[calc(20/24*100%)] grid w-[calc(3/24*100%)] place-items-center rounded-r-[9px] font-mono text-[10px] font-semibold text-white">
          CALLS
        </div>
        {ready && (
          <div
            className="bg-ds-text absolute -top-1.5 -bottom-1.5 w-0.5 transition-[left] duration-1000 ease-linear"
            style={{ left: `${(h / 24) * 100}%` }}
          >
            <span className="text-ds-text absolute -top-[18px] -left-3 font-mono text-[10px]">
              now
            </span>
          </div>
        )}
      </div>
      <div
        className="text-ds-muted mt-2 flex justify-between font-mono text-[11px]"
        aria-hidden="true"
      >
        <span>12 am</span>
        <span>6 am</span>
        <span>12 pm</span>
        <span>6 pm</span>
        <span>12 am IST</span>
      </div>

      <p className="mt-5 flex items-center gap-2.5 text-[14.5px]" aria-live="polite">
        <span
          aria-hidden="true"
          className={cn('h-2 w-2 shrink-0 rounded-full', open ? 'bg-ds-success' : 'bg-ds-muted')}
        />
        {!ready
          ? 'Checking the time…'
          : open
            ? 'Calls are open right now.'
            : 'Outside call hours now. Email any time, I reply within 24 hours.'}
      </p>
      <p className="text-ds-muted mt-2.5 text-[14.5px]">
        Calls: <b className="text-ds-text font-medium">8–11 pm IST</b> ={' '}
        <b className="text-ds-text font-medium">
          {fmt(tz, t, start)}–{fmt(tz, t, end)}
        </b>{' '}
        in {city} today. The rest is written, so nothing waits on a call.
      </p>
    </div>
  )
}
