'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { H1_HEADLINE } from '@/lib/utils/typography'
import type { NotFoundTile } from '@/lib/markdown/notFoundTiles'
import './NotFoundScene.css'

// Tiles per row (each is rendered twice for the loop). 10 x 318px is wider than any screen's
// visible wall, and it keeps the DOM near 120 tiles instead of ~280.
const PER_LANE = 10

const LANES = [
  { from: 0, dur: 110 },
  { from: 5, dur: 95, rev: true },
  { from: 9, dur: 120 },
  { from: 3, dur: 100, rev: true },
  { from: 12, dur: 115 },
  { from: 7, dur: 98, rev: true },
]

const arrow = (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

function Tile({ t, hidden }: { t: NotFoundTile; hidden?: boolean }) {
  return (
    // Plain <a>: a 404 doesn't need client-side routing, and 120 next/link instances were the
    // bulk of this page's hydration cost.
    <a
      href={t.href}
      tabIndex={-1}
      aria-hidden={hidden || undefined}
      className="nf-tile"
      style={{ ['--k' as string]: t.color }}
    >
      {t.icon && (
        // eslint-disable-next-line @next/next/no-img-element -- 34px decorative icon, already a small PNG
        <img src={t.icon} alt="" width={34} height={34} loading="lazy" />
      )}
      <i>{t.label}</i>
      <b>{t.title}</b>
      <small>{t.href}</small>
    </a>
  )
}

export function NotFoundScene({ tiles }: { tiles: NotFoundTile[] }) {
  const pathname = usePathname()
  const sceneRef = useRef<HTMLDivElement>(null)
  const planeRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = canvasRef.current
    const plane = planeRef.current
    const scene = sceneRef.current
    const g = cv?.getContext('2d')
    if (!cv || !plane || !scene || !g) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Touch has no hover, so the wall can't follow a pointer: it drifts on its own instead,
    // and the dots answer taps and drags on the 404 itself.
    const coarse = window.matchMedia('(hover: none)').matches
    let frame = 0

    type Dot = {
      hx: number
      hy: number
      x: number
      y: number
      vx: number
      vy: number
      t: number
      s: number
    }
    let W = 0
    let H = 0
    let dpr = 1
    let dots: Dot[] = []
    // Dots grouped into BANDS colour bands: one path + one fill per band instead of ~2.5k fills.
    const BANDS = 12
    let bands: Dot[][] = []
    let bandColor: string[] = []
    let mx = -1e3
    let my = -1e3
    let burst = false
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    let raf = 0
    let visible = true
    // The dots only need repainting while they move (or after a resize / theme change). On touch
    // the wall drifts forever, so without this flag every frame repainted ~2.5k arcs for nothing.
    let settled = false

    const build = () => {
      const r = cv.getBoundingClientRect()
      if (!r.width) return
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = cv.width = Math.round(r.width * dpr)
      H = cv.height = Math.round(r.height * dpr)
      const off = document.createElement('canvas')
      off.width = W
      off.height = H
      // willReadFrequently keeps this scratch canvas on the CPU: a GPU readback stalls the main thread.
      const c = off.getContext('2d', { willReadFrequently: true })
      if (!c) return
      c.fillStyle = '#fff'
      c.font = `700 ${H * 0.98}px ${getComputedStyle(document.body).fontFamily}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText('404', W / 2, H * 0.54)
      const data = c.getImageData(0, 0, W, H).data
      const step = Math.max(3, Math.round(W / 115))
      dots = []
      for (let y = step / 2; y < H; y += step)
        for (let x = step / 2; x < W; x += step)
          if (data[((y | 0) * W + (x | 0)) * 4 + 3] > 128)
            dots.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, t: x / W, s: step * 0.34 })
      bands = Array.from({ length: BANDS }, () => [])
      for (const p of dots) bands[Math.min(BANDS - 1, (p.t * BANDS) | 0)].push(p)
      recolor()
      settled = false
      draw()
    }

    const recolor = () => {
      const light = document.documentElement.dataset.theme === 'light'
      bandColor = bands.map((_, i) => {
        const t = (i + 0.5) / BANDS
        return `hsl(${217 + t * 40},${light ? 78 : 90}%,${(light ? 46 : 62) + t * 6}%)`
      })
    }

    // Runs only while something is moving; asleep otherwise.
    const draw = () => {
      let moving = false
      if (!settled) {
        let dotsMoving = false
        g.clearRect(0, 0, W, H)
        const R = W * 0.09
        for (const p of dots) {
          if (!reduced) {
            const dx = p.x - mx
            const dy = p.y - my
            const d2 = dx * dx + dy * dy
            if (d2 < R * R) {
              const d = Math.sqrt(d2) || 1
              const f = (1 - d / R) * 3.2 * dpr
              p.vx += (dx / d) * f
              p.vy += (dy / d) * f
            }
            if (burst) {
              p.vx += (Math.random() - 0.5) * 14 * dpr
              p.vy += (Math.random() - 0.5) * 14 * dpr
            }
            p.vx += (p.hx - p.x) * 0.1
            p.vy += (p.hy - p.y) * 0.1
            p.vx *= 0.8
            p.vy *= 0.8
            p.x += p.vx
            p.y += p.vy
            if (Math.abs(p.vx) + Math.abs(p.vy) > 0.05 || Math.abs(p.hx - p.x) > 0.3)
              dotsMoving = true
          }
        }
        bands.forEach((band, i) => {
          g.fillStyle = bandColor[i]
          g.beginPath()
          for (const p of band) {
            g.moveTo(p.x + p.s, p.y)
            g.arc(p.x, p.y, p.s, 0, 6.283)
          }
          g.fill()
        })
        burst = false
        if (dotsMoving) moving = true
        else settled = true
      }
      if (!reduced) {
        if (coarse) {
          const t = performance.now() / 1000
          tx = Math.sin(t / 4.4) * 0.5
          ty = Math.cos(t / 5.6) * 0.3
          moving = true
        }
        cx += (tx - cx) * 0.08
        cy += (ty - cy) * 0.08
        // On touch, write the 3D transforms every other frame: the page is mid-range-phone heavy.
        if (!coarse || frame++ % 2 === 0) {
          // Write the transform itself, not a custom property: variables inherit, so changing one
          // on the plane restyled every tile each frame.
          plane.style.transform = `perspective(1800px) rotateX(${26 - cy * 4}deg) rotateZ(${-5 + cx * 3}deg) scale(1.18)`
          if (!coarse)
            cv.style.transform = `perspective(1000px) rotateY(${cx * 14}deg) rotateX(${-cy * 9}deg)`
        }
        if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002) moving = true
      }
      raf = moving && visible ? requestAnimationFrame(draw) : 0
    }
    const wake = () => {
      if (!raf && !reduced) raf = requestAnimationFrame(draw)
    }

    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1
      ty = (e.clientY / window.innerHeight) * 2 - 1
      wake()
    }
    const onCanvasMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      mx = ((e.clientX - r.left) * W) / r.width
      my = ((e.clientY - r.top) * H) / r.height
      settled = false
      wake()
    }
    const onLeave = () => {
      mx = my = -1e3
      tx = ty = 0
      settled = false
      wake()
    }
    const onDown = (e: PointerEvent) => {
      onCanvasMove(e)
      burst = true
      wake()
    }

    if (!reduced) {
      if (!coarse) {
        window.addEventListener('pointermove', onMove)
        document.addEventListener('pointerleave', onLeave)
      }
      cv.addEventListener('pointermove', onCanvasMove)
      cv.addEventListener('pointerleave', onLeave)
      cv.addEventListener('pointercancel', onLeave)
      cv.addEventListener('pointerdown', onDown)
    }
    wake()
    const ro = new ResizeObserver(build)
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake()
    })
    io.observe(scene)
    const mo = new MutationObserver(() => {
      recolor()
      settled = false
      wake()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    document.fonts?.ready.then(build)
    build()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      cv.removeEventListener('pointermove', onCanvasMove)
      cv.removeEventListener('pointerleave', onLeave)
      cv.removeEventListener('pointercancel', onLeave)
      cv.removeEventListener('pointerdown', onDown)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
    }
  }, [])

  const n = tiles.length
  const rot = (from: number) => tiles.slice(from % n).concat(tiles.slice(0, from % n))

  return (
    <div ref={sceneRef} className="nf">
      <div className="nf-wall" aria-hidden="true">
        <div ref={planeRef} className="nf-plane">
          {LANES.map((l, i) => {
            const row = rot(l.from).slice(0, PER_LANE)
            return (
              <div key={i} className="nf-lane" data-rev={l.rev || undefined}>
                <div className="nf-track" style={{ ['--dur' as string]: `${l.dur}s` }}>
                  {row.map((t) => (
                    <Tile key={t.href} t={t} />
                  ))}
                  {row.map((t) => (
                    <Tile key={`${t.href}-2`} t={t} hidden />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="nf-veil" />

      <div className="nf-main">
        <p className="nf-get text-ds-error font-mono text-[14px]">
          <span className="text-ds-muted">GET</span> {pathname}{' '}
          <span className="text-ds-muted">→</span> 404
        </p>
        <canvas
          ref={canvasRef}
          className="nf-dots"
          role="img"
          aria-label="404, drawn in dots. Move the pointer through it."
        />
        <h1 className={`${H1_HEADLINE} nf-h1 max-w-[20ch]`}>
          That page isn’t here. The rest of the site is.
        </h1>
        <p className="nf-sub text-ds-muted max-w-[46ch] leading-relaxed">
          The link may be mistyped or the page moved. Nothing is broken on your side.
        </p>
        <div className="nf-actions mt-1 flex flex-wrap justify-center gap-3">
          <Button href="/" size="lg" iconRight={arrow}>
            Back to the homepage
          </Button>
          <Button href="/lab" size="lg" variant="outline">
            Open the Lab
          </Button>
        </div>
      </div>
    </div>
  )
}
