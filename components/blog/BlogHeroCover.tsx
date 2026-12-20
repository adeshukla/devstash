'use client'

import { useRef, type ReactNode, type PointerEvent } from 'react'

/**
 * Blog hero cover. The pointer tilts the frame a few degrees and zooms the
 * illustration toward the cursor, so its details come close (the frame stays
 * put and clips). With no pointer it drifts slowly once the page is engaged,
 * so the cover is never a still image. Transform only; skipped under
 * reduced motion and on touch (the drift still runs there).
 */
export function BlogHeroCover({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null)

  function move(e: PointerEvent<HTMLDivElement>) {
    const el = frame.current
    if (!el || e.pointerType === 'touch') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.dataset.live = ''
    el.style.setProperty('--hx', `${x * 100}%`)
    el.style.setProperty('--hy', `${y * 100}%`)
    el.style.setProperty('--ry', `${(x - 0.5) * 7}deg`)
    el.style.setProperty('--rx', `${(0.5 - y) * 5}deg`)
  }

  function leave() {
    const el = frame.current
    if (!el) return
    delete el.dataset.live
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--rx', '0deg')
  }

  return (
    <div className="hero-cover-stage" onPointerMove={move} onPointerLeave={leave}>
      <div ref={frame} className="hero-cover border-ds-border bg-ds-surface2 rounded-card border">
        <div className="hero-cover-art">{children}</div>
        <span className="hero-cover-glare" aria-hidden="true" />
      </div>
    </div>
  )
}
