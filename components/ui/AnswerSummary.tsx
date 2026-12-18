import type { CSSProperties, ReactNode } from 'react'
import Link from 'next/link'
import { Reveal } from '@/components/ui/Reveal'
import './AnswerSummary.css'

export interface AnswerFact {
  label: string
  /** Makes the fact a link, e.g. to the page it summarises. */
  href?: string
}

// A plain-text answer to the question a visitor most likely arrived with.
// Server-rendered and always visible (never in a tab or a closed accordion), so
// search and AI assistants can quote it and a browser can scroll to and
// highlight it from a text-fragment link.
//
// It sits as a band just under a page's hero: the question set large on the
// left, the answer on the right, with a few fact chips beneath. The motion is
// a rule that draws in and chips that arrive one by one (AnswerSummary.css).
export function AnswerSummary({
  question,
  children,
  facts = [],
  width = 'max-w-site',
  className = '',
}: {
  question: string
  children: ReactNode
  facts?: AnswerFact[]
  /** Container width, to line the band up with the page's content column. */
  width?: string
  className?: string
}) {
  return (
    <section aria-label="Short answer" className={`border-ds-border border-b ${className}`}>
      <Reveal className="answer-band">
        <div
          className={`${width} mx-auto grid gap-4 px-6 py-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14 md:py-10`}
        >
          <div>
            <p className="text-ds-accent font-mono text-xs">{'// short answer'}</p>
            <h2 className="text-ds-text mt-2 text-[clamp(20px,2.2vw,28px)] leading-tight font-bold tracking-tight">
              {question}
            </h2>
          </div>
          <div>
            <p className="text-ds-muted max-w-[64ch] text-base leading-relaxed sm:text-[17px]">
              {children}
            </p>
            {facts.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2 font-mono text-xs">
                {facts.map((f, i) => {
                  const style = { '--i': i } as CSSProperties
                  const chip =
                    'answer-fact border-ds-border2 bg-ds-surface text-ds-text inline-flex items-center gap-2 rounded-full border px-3 py-1'
                  return (
                    <li key={f.label} className="contents">
                      {f.href ? (
                        <Link href={f.href} style={style} className={`${chip} ring-hover`}>
                          {f.label}
                          <span aria-hidden="true">→</span>
                        </Link>
                      ) : (
                        <span style={style} className={chip}>
                          <span
                            className="bg-ds-success h-1.5 w-1.5 rounded-full"
                            aria-hidden="true"
                          />
                          {f.label}
                        </span>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  )
}
