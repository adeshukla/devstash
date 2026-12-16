import type { CSSProperties } from 'react'
import { BRAND_MARKS } from '@/lib/site/brandMarks'
import './CategoryIndex.css'

/** Decorative hero logo wall for /tools and /resources (real marks only, deduped). */
export function BrandWall({ items }: { items: { id: string; brand?: string }[] }) {
  const seen = new Set<string>()
  const tiles = items
    .filter((t) => {
      const path = BRAND_MARKS[t.id]
      if (!path || seen.has(path)) return false
      seen.add(path)
      return true
    })
    .slice(0, 12)
  return (
    <div className="brand-wall" aria-hidden="true">
      {tiles.map((t, i) => (
        <span
          key={t.id}
          className="brand-wall-tile"
          style={
            {
              '--i': i,
              '--brand': !t.brand || t.brand === 'mono' ? 'var(--color-ds-text)' : t.brand,
            } as CSSProperties
          }
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d={BRAND_MARKS[t.id]} />
          </svg>
        </span>
      ))}
    </div>
  )
}
