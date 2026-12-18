'use client'

import { Children, useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'
import './StepSlider.css'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * An ordered process (steps where order matters). Phones: one step per swipe, with a segmented
 * progress bar — one segment per step, filled up to the current one, tap a segment to jump —
 * and a "02 / 04 · Scope & quote" readout. sm and up: the children lay out as a grid.
 * Pass the <li> steps as children and their names as `labels`.
 */
export function StepSlider({
  labels,
  children,
  className,
}: {
  labels: string[]
  children: ReactNode
  /** Grid classes for sm and up. */
  className?: string
}) {
  const list = useRef<HTMLOListElement>(null)
  const [current, setCurrent] = useState(0)
  const n = labels.length

  useEffect(() => {
    const el = list.current
    if (!el) return
    let raf = 0
    const read = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const max = el.scrollWidth - el.clientWidth
        setCurrent(max > 0 ? Math.round((el.scrollLeft / max) * (n - 1)) : 0)
      })
    }
    el.addEventListener('scroll', read, { passive: true })
    return () => {
      el.removeEventListener('scroll', read)
      cancelAnimationFrame(raf)
    }
  }, [n])

  function go(i: number) {
    const el = list.current
    const item = el?.children[i] as HTMLElement | undefined
    if (!el || !item) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: item.offsetLeft - 24, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <div>
      <div className="mb-4 sm:hidden">
        <div className="flex items-baseline justify-between gap-3 font-mono text-xs">
          <span className="text-ds-accent-strong">
            {pad(current + 1)}
            <span className="text-ds-muted"> / {pad(n)}</span>
          </span>
          <span key={current} className="step-label text-ds-text truncate">
            {labels[current]}
          </span>
        </div>
        <div className="mt-1 flex gap-1.5" role="group" aria-label="Steps">
          {labels.map((l, i) => (
            <button
              key={l}
              type="button"
              className="step-seg"
              data-state={i < current ? 'done' : i === current ? 'on' : 'todo'}
              aria-label={`Go to step ${i + 1}: ${l}`}
              aria-current={i === current ? 'step' : undefined}
              onClick={() => go(i)}
            >
              <i />
            </button>
          ))}
        </div>
      </div>
      <ol
        ref={list}
        className={cn(
          'snap-row steps-row relative sm:mx-0 sm:grid sm:snap-none sm:gap-6 sm:overflow-visible sm:p-0',
          className
        )}
      >
        {Children.map(children, (c) => c)}
      </ol>
    </div>
  )
}
