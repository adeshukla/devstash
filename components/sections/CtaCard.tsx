import type { ReactNode } from 'react'
import { CardTilt } from '@/components/ui/CardTilt'
import { cn } from '@/lib/utils/cn'
import './CtaCard.css'

/**
 * The site's closing-call-to-action card. One design for every "talk to me /
 * where next" block: accent-to-purple wash, a dotted grid fading out to the
 * right, the DevStash mark as a watermark, and the same tilt + cursor
 * spotlight as every other card. `compact` stacks it for narrow columns.
 */
export function CtaCard({
  eyebrow,
  title,
  children,
  actions,
  compact = false,
  className,
}: {
  eyebrow?: string
  title: string
  children?: ReactNode
  actions: ReactNode
  compact?: boolean
  className?: string
}) {
  return (
    <CardTilt className={className} tilt={false}>
      <div
        className={cn(
          'card-glow hover:border-ds-accent/50 rounded-card border-ds-border from-ds-accent/[0.14] via-ds-surface to-ds-purple/[0.12] relative overflow-hidden border bg-gradient-to-br transition-colors',
          compact ? 'p-6' : 'p-6 sm:p-10'
        )}
      >
        <div
          className={cn(
            'relative flex flex-col gap-6',
            !compact && 'lg:flex-row lg:items-center lg:justify-between lg:gap-12'
          )}
        >
          <div className={cn(!compact && 'max-w-xl min-w-0 flex-1')}>
            {eyebrow && (
              <p className="text-ds-muted flex items-start gap-2 font-mono text-xs">
                <span
                  className="bg-ds-success mt-1 h-2 w-2 shrink-0 rounded-full"
                  aria-hidden="true"
                />
                {eyebrow}
              </p>
            )}
            <h2
              className={cn(
                'text-ds-text leading-tight font-bold tracking-tight',
                eyebrow && 'mt-3',
                compact ? 'text-xl' : 'text-2xl sm:text-3xl'
              )}
            >
              {title}
            </h2>
            {children && (
              <div
                className={cn(
                  'text-ds-muted mt-3 leading-relaxed',
                  compact ? 'text-sm' : 'text-base sm:text-lg'
                )}
              >
                {children}
              </div>
            )}
          </div>
          {!compact && (
            /* The >_ from the logo mark on its own, in the gap between text and buttons.
               It follows the cursor (opposite way, so it feels deeper than the card),
               the chevron nudges, the cursor blinks, and the chevron draws in on scroll. */
            <div
              aria-hidden="true"
              className="cta-mark hidden w-36 shrink-0 items-center justify-center xl:flex"
            >
              <svg viewBox="18 28 66 44" fill="none" className="w-full">
                <path
                  className="cta-chev stroke-ds-accent"
                  d="M23 34L46 50L23 66"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect
                  className="cta-cursor fill-ds-purple"
                  x="53"
                  y="57"
                  width="26"
                  height="7"
                  rx="3.5"
                />
              </svg>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3 lg:shrink-0">{actions}</div>
        </div>
      </div>
    </CardTilt>
  )
}
