'use client'

import { useRef, type ReactNode, type PointerEvent } from 'react'

interface Props {
  children: ReactNode
  category: string
  readingTime: number
  tags: string[]
  updated: string
}

/**
 * Blog hero stage. The cover tilts in 3D toward the pointer, a glow slab sits
 * behind it, a dot grid lights up under the cursor, and chips built from the
 * post's real data (tags, last update) float at
 * different depths. With no pointer it idles slowly after the page is engaged.
 * Transform and opacity only; no tilt under reduced motion or on touch.
 */
export function BlogHeroCover({ children, category, readingTime, tags, updated }: Props) {
  const stage = useRef<HTMLDivElement>(null)

  function move(e: PointerEvent<HTMLDivElement>) {
    const el = stage.current
    if (!el || e.pointerType === 'touch') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.dataset.live = ''
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
    el.style.setProperty('--px', String(x * 2 - 1))
    el.style.setProperty('--py', String(y * 2 - 1))
    el.style.setProperty('--gx', `${x * 100}%`)
  }

  function leave() {
    const el = stage.current
    if (!el) return
    delete el.dataset.live
    el.style.setProperty('--px', '0')
    el.style.setProperty('--py', '0')
  }

  return (
    <div ref={stage} className="hs" onPointerMove={move} onPointerLeave={leave}>
      <div className="hs-tilt">
        <span className="hs-slab" aria-hidden="true" />
        <div className="hs-frame border-ds-border bg-ds-surface2 rounded-card border">
          <div className="hs-art">{children}</div>
          <span className="hs-glare" aria-hidden="true" />
        </div>
        <span
          className="hs-chip"
          style={{ left: -12, top: -14, ['--z' as string]: '70px', ['--k' as string]: 20 }}
        >
          <span className="bg-ds-accent h-2 w-2 rounded-full" aria-hidden="true" />
          {tags[0] ? `#${tags[0]}` : category.replace('-', ' ')}
        </span>
        <span
          className="hs-chip"
          style={{ right: -10, top: 22, ['--z' as string]: '50px', ['--k' as string]: 12 }}
        >
          updated {updated}
        </span>
        <span
          className="hs-chip"
          style={{ left: 18, bottom: -16, ['--z' as string]: '60px', ['--k' as string]: 16 }}
        >
          {tags[1] ? `#${tags[1]}` : `${readingTime} min read`}
        </span>
      </div>
    </div>
  )
}
