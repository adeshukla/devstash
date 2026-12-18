import type { ReactNode } from 'react'

// A plain-text answer to the question a visitor most likely arrived with.
// Server-rendered and always visible (never in a tab or a closed accordion), so
// search and AI assistants can quote it and a browser can scroll to and
// highlight it from a text-fragment link.
export function AnswerSummary({
  question,
  children,
  className = '',
}: {
  question: string
  children: ReactNode
  className?: string
}) {
  return (
    <aside
      aria-label="Short answer"
      className={`border-ds-accent bg-ds-surface/60 rounded-r-card max-w-[68ch] border-l-2 py-4 pr-5 pl-5 ${className}`}
    >
      <p className="text-ds-accent font-mono text-xs">{question}</p>
      <p className="text-ds-text mt-2 text-base leading-relaxed">{children}</p>
    </aside>
  )
}
