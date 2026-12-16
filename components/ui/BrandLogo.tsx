import { BRAND_MARKS } from '@/lib/site/brandMarks'

/**
 * A brand's real mark (Simple Icons path) in a small tile. Brands Simple Icons
 * does not carry get a monogram instead, so every card still has a tile.
 * Colour and motion live on `.brand-logo` in CategoryIndex.css: muted at rest,
 * the brand colour on hover/focus of the surrounding `.brand-card`.
 */
export function BrandLogo({
  id,
  title,
  className,
}: {
  id: string
  title: string
  className?: string
}) {
  const path = BRAND_MARKS[id]
  return (
    <span aria-hidden="true" className={`brand-logo ${className ?? ''}`}>
      {path ? (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d={path} />
        </svg>
      ) : (
        <b>{title.trim().charAt(0).toUpperCase()}</b>
      )}
    </span>
  )
}
