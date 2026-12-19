'use client'

// The brief: three short steps that post to the existing /api/contact route
// with topic "agency". A live summary builds up as the visitor answers, so
// they can see exactly what will be sent.

import { useRef, useState } from 'react'
import { Button, Input, Select } from '@/components/ui'
import { cn } from '@/lib/utils/cn'
import { AGENCY_JOBS, totals } from '@/lib/utils/agencyJobs'
import { FIRST_TOUCH_KEY } from '@/components/layout/AnalyticsClicks'
import { trackAndLog, trackEvent, ANALYTICS_EVENTS } from '@/lib/analytics/events'
import { getRecaptchaToken, loadRecaptcha } from '@/lib/security/recaptchaClient'
import { useAgency } from './AgencyContext'
import './ProjectsExplorer.css'

const RECAPTCHA_ACTION = 'contact_form'
const WHEN = ['As soon as possible', 'Within 2 weeks', 'Within a month', 'Just planning'] as const

function readFirstTouch(): unknown {
  try {
    return JSON.parse(sessionStorage.getItem(FIRST_TOUCH_KEY) ?? 'null') ?? undefined
  } catch {
    return undefined
  }
}

export function AgencyBrief() {
  const { sel, toggle, url, setUrl, fromChecker } = useAgency()
  const [step, setStep] = useState(1)
  const [when, setWhen] = useState<(typeof WHEN)[number]>(WHEN[0])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [slack, setSlack] = useState(false)
  const [err, setErr] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const honey = useRef<HTMLInputElement>(null)

  const { jobs, price, lo, hi } = totals(sel)
  const jobNames = jobs.map((j) => j.title).join(', ')

  function next() {
    setErr('')
    if (step === 2 && url.trim() && !/^https?:\/\/\S+\.\S+/.test(url.trim())) {
      setErr('Start with https:// so I can open it.')
      return
    }
    if (step === 3) return void send()
    setStep(step + 1)
    trackEvent(ANALYTICS_EVENTS.agencyAction, { action: `brief_step_${step + 1}` })
  }

  async function send() {
    if (name.trim().length < 2) return setErr('Add your name so I know who to reply to.')
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      return setErr('Enter a work email so the quote reaches you.')
    setStatus('sending')
    const message = [
      `Jobs: ${jobNames}`,
      `Starting price: $${price} (${lo}–${hi} days)`,
      `Page or link: ${url.trim() || 'not given yet'}${fromChecker ? ' (from the link checker)' : ''}`,
      `Needed: ${when}`,
      `Updates by: ${slack ? 'Slack, send an invite to this email' : 'email'}`,
    ].join('\n')
    try {
      const recaptchaToken = await getRecaptchaToken(RECAPTCHA_ACTION)
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic: 'agency',
          subject: `Agency brief: ${jobNames}`.slice(0, 120),
          message,
          website: honey.current?.value || undefined,
          source: readFirstTouch(),
          tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
          recaptchaToken,
        }),
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong. Please try again.')
      setStatus('done')
      setStep(4)
      trackAndLog(ANALYTICS_EVENTS.contactFormSubmitted, { form: 'agency' })
    } catch (e) {
      setStatus('idle')
      setErr(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
    }
  }

  return (
    <div
      onFocus={() => void loadRecaptcha()}
      className="border-ds-border bg-ds-surface rounded-card border p-5 sm:p-8"
    >
      <p className="text-ds-accent font-mono text-sm" aria-live="polite">
        {step < 4 ? `Step ${step} of 3` : 'Done'}
      </p>
      <div className="bg-ds-border my-3 h-[3px] overflow-hidden rounded-full">
        <div
          className="bg-ds-accent h-full transition-[width] duration-500"
          style={{ width: `${(Math.min(step, 3) / 3) * 100}%` }}
        />
      </div>

      {step === 1 && (
        <div className="pe-swap">
          <p className="text-ds-text font-semibold">What do you need? (pick any)</p>
          <div className="mt-3 grid gap-2.5" role="group" aria-label="Jobs">
            {AGENCY_JOBS.map((j, i) => {
              const on = sel.includes(j.id)
              return (
                <button
                  key={j.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(j.id)}
                  className={cn(
                    'grid grid-cols-[28px_1fr_22px] items-center gap-3 rounded-xl border-[1.5px] px-4 py-3 text-left transition-colors',
                    on
                      ? 'border-ds-accent bg-ds-surface2'
                      : 'border-ds-border bg-ds-bg hover:border-ds-border2'
                  )}
                >
                  <span className="text-ds-muted font-mono text-xs">0{i + 1}</span>
                  <span className="text-ds-text">
                    {j.title}
                    <small className="text-ds-muted block text-[13.5px]">{j.tag}</small>
                  </span>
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
                </button>
              )
            })}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="pe-swap flex flex-col gap-5">
          <div>
            <Input
              label="Page or campaign link"
              name="url"
              inputMode="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://client-site.com/offer"
              hint="Optional. A design link works too."
            />
            {fromChecker && url && (
              <p className="text-ds-success mt-2 font-mono text-xs">
                ✓ filled in from your link check
              </p>
            )}
          </div>
          <Select
            label="When do you need it?"
            name="when"
            value={when}
            onChange={(e) => setWhen(e.target.value as (typeof WHEN)[number])}
          >
            {WHEN.map((w) => (
              <option key={w}>{w}</option>
            ))}
          </Select>
        </div>
      )}

      {step === 3 && (
        <div className="pe-swap flex flex-col gap-5">
          <Input
            label="Your name"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Cooper"
          />
          <Input
            label="Work email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@agency.com"
          />
          <label className="text-ds-muted flex items-start gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={slack}
              onChange={(e) => setSlack(e.target.checked)}
              className="accent-ds-accent mt-1 size-4 shrink-0"
            />
            <span>
              <span className="text-ds-text font-medium">Prefer Slack for updates?</span> I send a
              Slack invite to this email. Quotes and invoices stay on email.
            </span>
          </label>
          {/* Honeypot: hidden from people and screen readers; only bots fill it. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Website
              <input ref={honey} type="text" name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
        </div>
      )}

      {step === 4 && (
        <div role="status" className="pe-swap py-6 text-center">
          <svg
            width="56"
            height="56"
            viewBox="0 0 56 56"
            fill="none"
            aria-hidden="true"
            className="mx-auto"
          >
            <circle
              cx="28"
              cy="28"
              r="25"
              className="text-ds-success animate-stroke-draw motion-safe:[stroke-dashoffset:1.1] motion-reduce:animate-none"
              stroke="currentColor"
              strokeWidth="2.5"
              pathLength="1"
              strokeDasharray="1 2"
            />
            <path
              d="M17 29.5 24.5 37 39 20"
              className="text-ds-success animate-stroke-draw motion-safe:[stroke-dashoffset:1.1] motion-reduce:animate-none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength="1"
              strokeDasharray="1 2"
              style={{ animationDelay: '0.2s' }}
            />
          </svg>
          <p className="text-ds-success mt-3 text-lg font-semibold">Brief received</p>
          <p className="text-ds-muted mt-1 text-sm">
            You will get a fixed quote within 24 hours, at the email you gave.
            {slack ? ' The Slack invite goes to the same address.' : ''}
          </p>
        </div>
      )}

      {step < 4 && (
        <>
          <pre
            aria-label="Summary of your brief"
            className="border-ds-border2 bg-ds-bg text-ds-muted mt-5 min-h-[84px] rounded-xl border border-dashed p-3.5 font-mono text-[12.5px] leading-[1.8] [overflow-wrap:anywhere] whitespace-pre-wrap"
          >
            {jobNames && (
              <>
                <b className="text-ds-text font-medium">jobs</b> {jobNames}
                {'\n'}
              </>
            )}
            {step > 1 && (
              <>
                <b className="text-ds-text font-medium">page</b> {url.trim() || 'not given yet'}
                {'\n'}
                <b className="text-ds-text font-medium">needed</b> {when}
                {'\n'}
              </>
            )}
            {step > 2 && email.trim() && (
              <>
                <b className="text-ds-text font-medium">quote to</b> {email.trim()}
                {'\n'}
              </>
            )}
            {!jobNames && step === 1 && <span>Your picks show up here.</span>}
            <span className="text-ds-accent">▍</span>
          </pre>

          {err && (
            <p role="alert" className="text-ds-error mt-3 text-[13px]">
              {err}
            </p>
          )}

          <div className="mt-6 flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => setStep(step - 1)}
              className={step === 1 ? 'invisible' : undefined}
            >
              Back
            </Button>
            <Button
              onClick={next}
              loading={status === 'sending'}
              disabled={(step === 1 && !sel.length) || status === 'sending'}
            >
              {step === 3 ? 'Send brief' : 'Continue'}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
