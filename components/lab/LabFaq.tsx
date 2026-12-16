import './LabFaq.css'

interface FaqItem {
  question: string
  answer: string
}

/**
 * Native <details>/<summary> accordion — no client JS needed. Numbered, with a
 * hover and an open state, and the answer eases in (LabFaq.css) unless the
 * visitor has asked for less motion.
 */
export function LabFaq({
  items,
  defaultOpen = false,
}: {
  items: FaqItem[]
  /** Open the first answer on load, so a reader sees how it works at once. */
  defaultOpen?: boolean
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {items.map((item, i) => (
        <details
          key={item.question}
          open={defaultOpen && i === 0}
          className="group border-ds-border bg-ds-surface hover:border-ds-border2 open:border-ds-border2 open:bg-ds-surface2/60 rounded-xl border transition-[border-color,box-shadow,background-color] duration-300 ease-out open:shadow-[0_10px_30px_-18px_rgb(0_0_0/0.7)] hover:shadow-[0_8px_24px_-16px_rgb(0_0_0/0.6)]"
        >
          <summary className="focus-visible:outline-ds-accent flex cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3.5 marker:content-none focus-visible:outline-2 focus-visible:-outline-offset-2 sm:gap-4 sm:px-5 sm:py-4 [&::-webkit-details-marker]:hidden">
            <span
              className="text-ds-muted group-hover:text-ds-text group-open:text-ds-accent hidden w-6 shrink-0 font-mono text-xs transition-colors sm:block"
              aria-hidden="true"
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="text-ds-text min-w-0 flex-1 font-medium [overflow-wrap:anywhere] transition-transform duration-300 ease-out group-open:translate-x-0 group-hover:translate-x-0.5">
              {item.question}
            </span>
            {/* A filled disc, no border: a 1px outline on a small circle is what looked
                fuzzy. Only the colour changes, the disc itself never scales or rotates,
                so its edge stays crisp. Hover lifts it; open inverts it. */}
            <span
              className="bg-ds-surface2 text-ds-muted group-hover:bg-ds-border2 group-hover:text-ds-text group-open:bg-ds-text group-open:text-ds-bg flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-[color,background-color] duration-300"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-open:rotate-45 group-hover:rotate-90"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M8 3v10M3 8h10" />
              </svg>
            </span>
          </summary>
          <div className="faq-answer px-4 pb-4 sm:px-5 sm:pb-5 sm:pl-[3.75rem]">
            <p className="text-ds-muted text-sm leading-relaxed">{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  )
}
