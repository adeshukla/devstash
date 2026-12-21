'use client'

import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  tags: string[]
  readingTime: number
  /** Only when the post was updated after it was published. */
  updated?: string
}

const RADIUS = 120 // px around the pointer that pushes illustration parts away
const PUSH = 0.9
const SPRING = 0.14
const DAMP = 0.78

interface Bit {
  el: SVGElement
  x: number
  y: number
  vx: number
  vy: number
}

/**
 * Blog hero stage. The cover tilts a few degrees toward the pointer and the
 * parts of its illustration are loose: a finger or cursor pushes nearby pieces
 * away, they spring back with a wobble, and a tap kicks everything close by.
 * Chips built from the post's real data float at different depths. With no
 * pointer the illustration idles on its own (.ill-scene in globals.css).
 * Everything runs in one effect with native listeners; transform/translate only.
 */
export function BlogHeroCover({ children, tags, readingTime, updated }: Props) {
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    // Pieces of the illustration. If the scene is only a few big groups, go one level in.
    let parts = Array.from(el.querySelectorAll<SVGElement>('.ill-scene > *'))
    if (parts.length < 8)
      parts = parts.flatMap((p) =>
        p.tagName === 'g' ? (Array.from(p.children) as SVGElement[]) : [p]
      )
    const bits: Bit[] = parts.map((p) => ({ el: p, x: 0, y: 0, vx: 0, vy: 0 }))
    let pointer: { x: number; y: number } | null = null
    let raf = 0

    const tick = () => {
      const svg = el.querySelector('svg')
      // 1 CSS px of translate on an SVG child is one viewBox unit, so convert screen px.
      const k = svg ? svg.getBoundingClientRect().width / 320 : 1
      let moving = false
      for (const b of bits) {
        if (pointer) {
          const r = b.el.getBoundingClientRect()
          const dx = r.left + r.width / 2 - pointer.x
          const dy = r.top + r.height / 2 - pointer.y
          const d = Math.hypot(dx, dy) || 1
          if (d < RADIUS) {
            const f = (1 - d / RADIUS) * PUSH
            b.vx += (dx / d) * f
            b.vy += (dy / d) * f
          }
        }
        b.vx = (b.vx - b.x * SPRING) * DAMP
        b.vy = (b.vy - b.y * SPRING) * DAMP
        b.x += b.vx
        b.y += b.vy
        const still = Math.abs(b.x) + Math.abs(b.y) + Math.abs(b.vx) + Math.abs(b.vy) < 0.02
        if (still && !pointer) {
          b.el.style.translate = ''
          b.x = b.y = b.vx = b.vy = 0
        } else {
          moving = true
          b.el.style.translate = `${b.x / k}px ${b.y / k}px`
        }
      }
      raf = moving || pointer ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const track = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      el.dataset.live = ''
      el.style.setProperty('--mx', `${x * 100}%`)
      el.style.setProperty('--my', `${y * 100}%`)
      el.style.setProperty('--gx', `${x * 100}%`)
      if (e.pointerType !== 'touch') {
        el.style.setProperty('--px', String(x * 2 - 1))
        el.style.setProperty('--py', String(y * 2 - 1))
      }
      pointer = { x: e.clientX, y: e.clientY }
      wake()
    }
    const down = (e: PointerEvent) => {
      // A tap or click kicks the pieces around it outward.
      for (const b of bits) {
        const r = b.el.getBoundingClientRect()
        const dx = r.left + r.width / 2 - e.clientX
        const dy = r.top + r.height / 2 - e.clientY
        const d = Math.hypot(dx, dy) || 1
        if (d < RADIUS * 1.6) {
          const f = (1 - d / (RADIUS * 1.6)) * 9
          b.vx += (dx / d) * f
          b.vy += (dy / d) * f
        }
      }
      track(e)
    }
    const leave = () => {
      pointer = null
      wake()
      delete el.dataset.live
      el.style.setProperty('--px', '0')
      el.style.setProperty('--py', '0')
    }
    const up = (e: PointerEvent) => {
      if (e.pointerType === 'touch') leave()
    }

    el.addEventListener('pointermove', track)
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', leave)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', track)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', leave)
    }
  }, [])

  const chip = (extra: string) => `hs-chip ${extra}`
  return (
    <div ref={stage} className="hs">
      <div className="hs-tilt">
        <span className="hs-slab" aria-hidden="true" />
        <div className="hs-frame border-ds-border bg-ds-surface2 rounded-card border">
          <div className="hs-art">{children}</div>
          <span className="hs-glare" aria-hidden="true" />
        </div>
        <span className={chip('hs-c1')}>
          <span className="bg-ds-accent h-2 w-2 rounded-full" aria-hidden="true" />
          {tags[0] ? `#${tags[0]}` : `${readingTime} min read`}
        </span>
        <span className={chip('hs-c2')}>
          {updated ? `updated ${updated}` : `${readingTime} min read`}
        </span>
        <span className={chip('hs-c3')}>{tags[1] ? `#${tags[1]}` : `${readingTime} min read`}</span>
      </div>
    </div>
  )
}
