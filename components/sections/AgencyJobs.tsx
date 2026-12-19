'use client'

// Same split as the Services explorer: a list on the left, a sticky detail on
// the right (under the row on phones). Each row says plainly what you send and
// what you get back, so the page can be understood from the list alone.

import { useState, type KeyboardEvent } from 'react'
import { Button, CardTilt } from '@/components/ui'
import { Icon } from '@/components/icons/Icon'
import { scrollRowToTop } from '@/lib/utils/scrollRow'
import { cn } from '@/lib/utils/cn'
import { AGENCY_JOBS, type AgencyJob, type AgencyJobId } from '@/lib/utils/agencyJobs'
import { trackEvent, ANALYTICS_EVENTS } from '@/lib/analytics/events'
import { useAgency } from './AgencyContext'
import { AgencyScene } from './AgencyScenes'
import './ProjectsExplorer.css'
import './AnimatedCover.css'

function Detail({ job }: { job: AgencyJob }) {
  const { sel, toggle, add } = useAgency()
  const picked = sel.includes(job.id)
  const [run, setRun] = useState(0)
  return (
    <div className="pe-swap flex flex-col gap-6">
      <CardTilt>
        <div className="card-spotlight card-glow rounded-xl">
          <div className="cover-once bg-ds-surface2 relative h-48 w-full overflow-hidden rounded-xl sm:h-60">
            <div key={run} className="h-full w-full">
              <AgencyScene id={job.id} />
            </div>
            <button
              type="button"
              onClick={() => setRun((n) => n + 1)}
              className="text-ds-muted hover:text-ds-text border-ds-border bg-ds-surface/80 absolute top-3 right-3 z-10 flex min-h-8 items-center gap-1.5 rounded-md border px-2.5 font-mono text-[11px] transition-colors"
            >
              <span aria-hidden="true">↻</span> replay
            </button>
          </div>
        </div>
      </CardTilt>

      <div className="flex flex-col gap-3">
        <span className="text-ds-muted font-mono text-xs">{job.tag}</span>
        <h3 className="text-ds-text text-2xl font-bold tracking-tight">{job.title}</h3>
        <p className="text-ds-text text-lg leading-snug font-medium">{job.pitch}</p>
        <p className="text-ds-muted leading-relaxed">{job.body}</p>
      </div>

      <div>
        <p className="text-ds-text mb-3 text-sm font-medium">What you get</p>
        <ul className="flex flex-col gap-3">
          {job.gets.map((g) => (
            <li key={g} className="text-ds-muted flex gap-3 text-sm leading-relaxed">
              <Icon name="check" className="text-ds-success mt-0.5 h-4 w-4 shrink-0" />
              {g}
            </li>
          ))}
        </ul>
        <p className="text-ds-muted border-ds-border mt-5 border-t pt-4 text-sm">
          <b className="text-ds-text font-medium">Best when</b> {job.fit}
        </p>
      </div>

      <div className="border-ds-border flex flex-wrap items-end gap-x-8 gap-y-3 border-t pt-5">
        <div>
          <p className="text-ds-muted font-mono text-xs">starting from</p>
          <p className="text-ds-text font-mono text-2xl font-semibold">${job.price}</p>
        </div>
        <div>
          <p className="text-ds-muted font-mono text-xs">time</p>
          <p className="text-ds-text font-mono text-2xl font-semibold">
            {job.days[0]}–{job.days[1]} days
          </p>
        </div>
        <Button
          variant={picked ? 'outline' : 'primary'}
          size="sm"
          className="sm:ml-auto"
          onClick={() => {
            if (picked) toggle(job.id)
            else {
              add(job.id)
              trackEvent(ANALYTICS_EVENTS.agencyAction, { action: 'job_added', job: job.id })
            }
          }}
        >
          {picked ? 'Added to estimate ✓' : 'Add to estimate'}
        </Button>
      </div>
    </div>
  )
}

export function AgencyJobs() {
  const [activeId, setActiveId] = useState<AgencyJobId>('lp')
  const active = AGENCY_JOBS.find((j) => j.id === activeId) ?? AGENCY_JOBS[0]

  function onKeyDown(e: KeyboardEvent<HTMLUListElement>) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const i = AGENCY_JOBS.findIndex((j) => j.id === active.id)
    const next =
      AGENCY_JOBS[(i + (e.key === 'ArrowDown' ? 1 : -1) + AGENCY_JOBS.length) % AGENCY_JOBS.length]
    setActiveId(next.id)
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-key="${next.id}"]`)?.focus()
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[5fr_7fr]">
      <div className="min-w-0">
        <ul
          className="border-ds-border divide-ds-border divide-y border-y"
          onKeyDown={onKeyDown}
          aria-label="Jobs"
        >
          {AGENCY_JOBS.map((j, i) => {
            const isActive = j.id === active.id
            return (
              <li key={j.id}>
                <button
                  type="button"
                  data-key={j.id}
                  aria-expanded={isActive}
                  onClick={(e) => {
                    setActiveId(j.id)
                    scrollRowToTop(e.currentTarget)
                  }}
                  className="group relative isolate flex w-full scroll-mt-20 items-center gap-4 py-5 pr-3 pl-5 text-left"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'from-ds-accent/10 absolute -inset-x-2 inset-y-1 -z-10 rounded-lg bg-gradient-to-r to-transparent transition-opacity duration-300',
                      isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    )}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      'bg-ds-accent absolute top-3 bottom-3 left-0 w-0.5 origin-center rounded-full transition-transform duration-300',
                      isActive ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-50'
                    )}
                  />
                  <span
                    className={cn(
                      'w-6 shrink-0 font-mono text-xs transition-colors',
                      isActive ? 'text-ds-accent' : 'text-ds-muted group-hover:text-ds-accent'
                    )}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span
                      className={cn(
                        'font-semibold [overflow-wrap:anywhere] transition-colors',
                        isActive ? 'text-ds-accent' : 'text-ds-text group-hover:text-ds-accent'
                      )}
                    >
                      {j.title}
                    </span>
                    <span className="text-ds-muted text-[13.5px] leading-snug">
                      {j.send} <span aria-hidden="true">→</span>
                      <span className="sr-only">gives</span> {j.get}
                    </span>
                  </span>
                  <span className="text-ds-muted shrink-0 font-mono text-xs">from ${j.price}</span>
                </button>
                {isActive && (
                  <div className="pt-1 pb-10 lg:hidden">
                    <Detail key={j.id} job={j} />
                  </div>
                )}
              </li>
            )
          })}
        </ul>

        <div className="border-ds-border bg-ds-surface rounded-card mt-6 border p-5">
          <p className="text-ds-text text-sm font-medium">Not sure which job fits?</p>
          <p className="text-ds-muted mt-1.5 text-sm leading-relaxed">
            Send me the page or the link. I will tell you which one it needs, or that it needs none.
          </p>
          <Button href="#brief" variant="outline" size="sm" className="mt-3">
            Ask me
          </Button>
        </div>
      </div>

      <div className="hidden lg:block">
        <div className="sticky top-24">
          <Detail key={active.id} job={active} />
        </div>
      </div>
    </div>
  )
}
