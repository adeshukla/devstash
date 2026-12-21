'use client'

import { useEffect, useRef, useState } from 'react'
import './FooterScene.css'
import { patchFooterScene } from './footerSceneArt'

// Built by scripts/footer-room/build.mjs: one inline-able <svg>, CSS scoped under
// .fs-root, starting paused (.is-paused). Same-origin, so CSP's style-src
// 'unsafe-inline' covers its <style>.
const SRC = '/images/animations/footer-room.svg'

// The back wall is 1920×560; the view reaches 90 beyond each side and 52.5 above it so the
// ceiling and both side walls show. Narrower screens crop toward the desk rather than
// shrinking the whole room; the aspect classes on the frame below must match.
const VIEWS = [
  { query: '(min-width: 1024px)', box: '-90 -52.5 2100 612.5' },
  { query: '(min-width: 640px)', box: '522.5 -52.5 1487.5 612.5' },
  { query: 'all', box: '977 -52.5 765.6 612.5' }, // phones: the brief's 5:4 mobile frame, on the desk
]

/** Point the wall clock at the visitor's own local time (hands only; the red second hand just sweeps). */
function setClock(svg: SVGSVGElement) {
  const d = new Date()
  const m = d.getMinutes()
  svg
    .querySelector('.fs-hh')
    ?.setAttribute('transform', `rotate(${((d.getHours() % 12) + m / 60) * 30})`)
  svg.querySelector('.fs-mh')?.setAttribute('transform', `rotate(${m * 6})`)
}

function setPlaying(svg: SVGSVGElement | null, play: boolean) {
  svg?.classList.toggle('is-paused', !play)
}

/**
 * The footer room: an animated night scene (walk-in, lights, desk, the city
 * outside). Costs nothing on page load: the scene loads only when the visitor
 * is within ~600px of the footer, plays its intro on every page load when it
 * is on screen (it used to play once per tab; a refresh opened on the finished
 * scene), and pauses whenever it is off screen. Visitors can pause it (WCAG
 * 2.2.2); reduced motion gets the finished frame from the scene's own CSS.
 */
export function FooterScene({ bleed = false }: { bleed?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const visible = useRef(false)
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(paused)

  useEffect(() => {
    pausedRef.current = paused
    setPlaying(svgRef.current, !paused && visible.current)
  }, [paused])

  useEffect(() => {
    const el = host.current
    if (!el) return
    let cancelled = false
    let clock = 0
    const queries = VIEWS.map((v) => window.matchMedia(v.query))
    const fit = () => {
      const view = VIEWS[queries.findIndex((q) => q.matches)]
      if (view) svgRef.current?.setAttribute('viewBox', view.box)
    }
    queries.forEach((q) => q.addEventListener('change', fit))

    const onScreen = new IntersectionObserver(
      ([entry]) => {
        visible.current = !!entry?.isIntersecting
        setPlaying(svgRef.current, !pausedRef.current && visible.current)
      },
      { threshold: 0.35 }
    )

    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry?.isIntersecting) return
        near.disconnect()
        try {
          const markup = await fetch(SRC).then((r) => (r.ok ? r.text() : Promise.reject()))
          if (cancelled) return
          el.innerHTML = patchFooterScene(markup)
          const svg = el.querySelector('svg')
          if (!svg) return
          svgRef.current = svg
          setClock(svg)
          clock = window.setInterval(() => setClock(svg), 30_000)
          fit()
          setReady(true)
          // Reduced motion: the scene's CSS collapses every animation to its end frame.
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
            return setPlaying(svg, true)
          // Phones crop to the desk, so the walk across the room is off frame: start
          // the intro as he walks in under the third light instead of on an empty desk.
          if (!queries[1]?.matches) {
            for (const a of svg.getAnimations({ subtree: true }))
              if (
                a.effect?.getComputedTiming().iterations !== Infinity &&
                Number(a.currentTime ?? 0) < 4200
              )
                a.currentTime = 4200
          }
          onScreen.observe(el)
        } catch {
          // Decorative: if it can't load, the footer simply has no scene.
        }
      },
      { rootMargin: '600px 0px' }
    )
    near.observe(el)

    return () => {
      cancelled = true
      window.clearInterval(clock)
      near.disconnect()
      onScreen.disconnect()
      queries.forEach((q) => q.removeEventListener('change', fit))
    }
  }, [])

  return (
    <div
      className={`fs-frame bg-ds-surface2 relative aspect-[700/560] overflow-hidden sm:aspect-[1360/560] lg:aspect-[1920/560] ${bleed ? '' : 'border-ds-border rounded-card border'}`}
    >
      <div ref={host} className="absolute inset-0 [&>svg]:block [&>svg]:h-full [&>svg]:w-full" />
      {ready && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="border-ds-border2 bg-ds-bg/80 text-ds-text hover:border-ds-accent focus-visible:outline-ds-accent absolute right-3 bottom-3 z-10 inline-flex h-10 items-center gap-2 rounded-full border px-4 font-mono text-xs backdrop-blur-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:hidden"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5 fill-current">
            {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zm5 0h3v11H9z" />}
          </svg>
          {paused ? 'Play animation' : 'Pause animation'}
        </button>
      )}
    </div>
  )
}
