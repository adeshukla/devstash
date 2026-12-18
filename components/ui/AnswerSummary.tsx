import type { ReactNode } from 'react'

// A plain-text answer to the question a visitor most likely arrived with.
// Server-rendered and always visible (never in a tab or a closed accordion), so
// search and AI assistants can quote it and a browser can scroll to and
// highlight it from a text-fragment link.
//
// It sits as a quiet band just under a page's hero, in the site's own idiom: a
// mono "// question" label beside body text in the same muted colour as the
// hero paragraph. No panel, no side rule, nothing that competes with the hero.
export function AnswerSummary({
  question,
  children,
  width = 'max-w-site',
  className = '',
}: {
  question: string
  children: ReactNode
  /** Container width, to line the band up with the page's content column. */
  width?: string
  className?: string
}) {
  return (
    <section aria-label="Short answer" className={`border-ds-border border-b ${className}`}>
      <div
        className={`${width} mx-auto grid gap-2 px-6 py-5 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] md:gap-10 md:py-6`}
      >
        <p className="text-ds-accent font-mono text-xs leading-relaxed md:pt-1">{`// ${question}`}</p>
        <p className="text-ds-muted max-w-[72ch] text-sm leading-relaxed sm:text-base">
          {children}
        </p>
      </div>
    </section>
  )
}
