'use client'

// The /agencies hero object: the page you resell, drawn as an exploded
// technical drawing. Five layers, bottom to top: design, markup, styles,
// tracking, live page. It tilts with the cursor, explodes and assembles on its
// own while in view, and a layer lifts and explains itself on hover or focus.
// CSS 3D, transform and opacity only (AgencyHeroLayers.css). Reduced motion gets
// the exploded drawing, still. All brand names are samples (RULE 5).

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { cn } from '@/lib/utils/cn'
import { useAgency } from './AgencyContext'
import './AgencyHeroLayers.css'

const BRANDS = ['Your agency', 'Agency B', 'Agency C'] as const

const LAYERS = [
  {
    id: 'design',
    label: 'design',
    text: 'Your approved Figma frame. I build exactly this and redraw nothing.',
  },
  {
    id: 'markup',
    label: 'markup',
    text: 'Hand-written HTML. No page builder, no plugin stack to unpick later.',
  },
  {
    id: 'styles',
    label: 'styles',
    text: 'Your colours, type and spacing, mobile first, built to speed targets.',
  },
  {
    id: 'tracking',
    label: 'tracking',
    text: 'UTM-safe links and GA4 events, tested before the page is handed over.',
  },
  {
    id: 'live',
    label: 'live page',
    text: 'The finished page under your name. Mine appears nowhere on it.',
  },
] as const

const GAP_OPEN = 13 // cqw between layers when exploded
const GAP_SHUT = 0.9

const mono = 'font-mono'

const T = 'text-ds-text'
const M = 'text-ds-muted'

function Bar({ w, c = 'bg-ds-border2', h = '1.2cqw' }: { w: string; c?: string; h?: string }) {
  return <span className={`${c} block rounded-full`} style={{ width: w, height: h }} />
}

function PlaneBody({ id, brand }: { id: (typeof LAYERS)[number]['id']; brand: string }) {
  if (id === 'design')
    return (
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(color-mix(in srgb, var(--color-ds-border2) 80%, transparent) 1px, transparent 1px)',
          backgroundSize: '3cqw 3cqw',
        }}
      >
        {/* rulers */}
        <span className="bg-ds-border2 absolute top-[3cqw] right-0 left-[3cqw] h-px" />
        <span className="bg-ds-border2 absolute top-[3cqw] bottom-0 left-[3cqw] w-px" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
          <span
            key={k}
            className="bg-ds-border2 absolute top-[2cqw] h-[1cqw] w-px"
            style={{ left: `${3 + k * 7}cqw` }}
          />
        ))}
        <div className="border-ds-accent absolute top-[5cqw] right-[3cqw] bottom-[3cqw] left-[5cqw] rounded-[0.8cqw] border border-dashed">
          {[
            '-top-[0.9cqw] -left-[0.9cqw]',
            '-top-[0.9cqw] -right-[0.9cqw]',
            '-bottom-[0.9cqw] -left-[0.9cqw]',
            '-bottom-[0.9cqw] -right-[0.9cqw]',
          ].map((p) => (
            <span
              key={p}
              className={`border-ds-accent absolute h-[1.8cqw] w-[1.8cqw] border bg-white ${p}`}
            />
          ))}
          <div className="absolute top-[2.4cqw] left-[2.4cqw] flex flex-col gap-[1.2cqw]">
            <Bar w="22cqw" c="bg-ds-text/70" h="1.8cqw" />
            <Bar w="15cqw" c="bg-ds-text/45" h="1.8cqw" />
            <Bar w="19cqw" />
            <Bar w="16cqw" />
            <span className="bg-ds-cta mt-[1cqw] block h-[4cqw] w-[10cqw] rounded-[0.7cqw]" />
          </div>
          {/* image placeholder, drawn as a crossed box like a real artboard */}
          <svg
            viewBox="0 0 20 16"
            className="border-ds-border2 absolute top-[2.4cqw] right-[2.4cqw] w-[20cqw] rounded-[0.6cqw] border"
            aria-hidden="true"
          >
            <path d="M0 0L20 16M20 0L0 16" className="stroke-ds-border2" strokeWidth="0.15" />
          </svg>
          <span
            className={`${mono} text-ds-muted absolute right-[2.4cqw] bottom-[1.6cqw] text-[1.4cqw]`}
          >
            360 · 1440
          </span>
        </div>
        <span
          className={`${mono} bg-ds-accent absolute top-[0.2cqw] left-[5cqw] rounded-[0.4cqw] px-[1cqw] py-[0.4cqw] text-[1.4cqw] leading-none font-semibold text-white`}
        >
          Frame · approved
        </span>
      </div>
    )
  if (id === 'markup')
    return (
      <pre
        className={`${mono} absolute inset-0 m-0 p-[2.4cqw] text-[1.7cqw] leading-[1.65] whitespace-pre [font-variant-ligatures:none]`}
      >
        {[
          [M, '<main class="offer">'],
          [T, '  <h1>Spring offer</h1>'],
          [T, '  <img src="hero.avif" width="640"'],
          [T, '       height="480" alt="Offer">'],
          [T, '  <a href="/go?utm_campaign='],
          [T, '     spring-sale">Get a quote</a>'],
          [T, '  <form data-event="lead">'],
          ['text-ds-success', '  <!-- no builder, no plugins -->'],
          [M, '</main>'],
        ].map(([c, t], n) => (
          <span key={n} className="block">
            <span className="text-ds-muted/60 mr-[1.6cqw] select-none">{n + 1}</span>
            <span className={c}>{t}</span>
          </span>
        ))}
      </pre>
    )
  if (id === 'styles')
    return (
      <div className="absolute inset-0 p-[2.6cqw]">
        <div className="flex items-center gap-[1.4cqw]">
          {[
            ['bg-ds-cta', 'brand'],
            ['bg-ds-text', 'text'],
            ['bg-ds-muted', 'muted'],
            ['bg-ds-border2', 'line'],
            ['bg-ds-success', 'ok'],
          ].map(([c, n]) => (
            <span key={n} className="flex flex-col items-center gap-[0.6cqw]">
              <span className={`${c} block h-[5.6cqw] w-[5.6cqw] rounded-[1cqw]`} />
              <span className={`${mono} text-ds-muted text-[1.3cqw]`}>{n}</span>
            </span>
          ))}
        </div>
        <div className="mt-[2cqw] flex items-end gap-[3cqw]">
          <span className="text-ds-text text-[9cqw] leading-none font-bold tracking-tight">Aa</span>
          <div className="flex flex-col gap-[0.4cqw]">
            <span className="text-ds-text text-[3.6cqw] leading-none font-bold">Heading 36</span>
            <span className="text-ds-text text-[2.4cqw] leading-none">Body 16 / 1.6</span>
            <span className={`${mono} text-ds-muted text-[1.6cqw] leading-none`}>mobile first</span>
          </div>
        </div>
        <div className="mt-[2.2cqw] flex items-end gap-[1.2cqw]" aria-hidden="true">
          {[2, 3, 5, 8, 12].map((h) => (
            <span
              key={h}
              className="bg-ds-accent/50 w-[2cqw]"
              style={{ height: `${h * 0.55}cqw` }}
            />
          ))}
          <span className={`${mono} text-ds-muted ml-[1cqw] text-[1.5cqw]`}>
            spacing 4 · 8 · 16 · 24
          </span>
        </div>
      </div>
    )
  if (id === 'tracking')
    return (
      <div className="absolute inset-0 p-[2.6cqw]">
        <span
          className={`${mono} border-ds-border2 bg-ds-bg text-ds-text inline-block rounded-[0.8cqw] border px-[1.4cqw] py-[0.8cqw] text-[1.7cqw]`}
        >
          ?utm_campaign=<span className="text-ds-success">spring-sale</span>
        </span>
        <div className={`${mono} mt-[2cqw] flex flex-col gap-[0.9cqw] text-[1.6cqw]`}>
          {[
            ['click', 'cta_click'],
            ['scroll', 'scroll_75'],
            ['submit', 'generate_lead'],
          ].map(([a, e]) => (
            <span
              key={e}
              className="border-ds-border bg-ds-bg flex items-center gap-[1.4cqw] rounded-[0.6cqw] border px-[1.4cqw] py-[0.8cqw]"
            >
              <span className="bg-ds-accent block h-[1.4cqw] w-[1.4cqw] rounded-full" />
              <span className="text-ds-muted w-[7cqw]">{a}</span>
              <span className="text-ds-text">{e}</span>
              <span className="text-ds-success ml-auto">✓</span>
            </span>
          ))}
        </div>
        <span
          className={`${mono} border-ds-success text-ds-success absolute right-[2.6cqw] bottom-[2cqw] rounded-[0.6cqw] border px-[1.2cqw] py-[0.5cqw] text-[1.5cqw]`}
        >
          GA4 DebugView
        </span>
      </div>
    )
  return (
    <div className="absolute inset-0">
      <div className="border-ds-border flex items-center justify-between border-b px-[2.6cqw] py-[1.6cqw]">
        <span
          key={brand}
          className="animate-fade-in text-ds-text truncate text-[2.4cqw] font-bold tracking-tight"
        >
          {brand}
        </span>
        <span className="flex items-center gap-[1.6cqw]">
          <Bar w="5cqw" h="0.9cqw" />
          <Bar w="5cqw" h="0.9cqw" />
          <span className="bg-ds-cta block h-[2.6cqw] w-[8cqw] rounded-[0.6cqw]" />
        </span>
      </div>
      <div className="flex gap-[2cqw] px-[2.6cqw] pt-[2cqw]">
        <div className="flex flex-1 flex-col gap-[1.2cqw]">
          <Bar w="26cqw" c="bg-ds-text/80" h="2cqw" />
          <Bar w="18cqw" c="bg-ds-text/55" h="2cqw" />
          <Bar w="24cqw" />
          <Bar w="20cqw" />
          <span className="bg-ds-cta mt-[0.8cqw] block h-[4cqw] w-[11cqw] rounded-[0.8cqw]" />
        </div>
        <svg
          viewBox="0 0 20 16"
          className="border-ds-border2 bg-ds-surface2 w-[19cqw] shrink-0 self-start rounded-[0.6cqw] border"
          aria-hidden="true"
        >
          <path d="M0 13L6 7L10 11L14 5L20 12V16H0Z" className="fill-ds-accent/40" />
        </svg>
      </div>
      <div className="mt-[2cqw] grid grid-cols-3 gap-[1.6cqw] px-[2.6cqw]">
        {[0, 1, 2].map((k) => (
          <span
            key={k}
            className="border-ds-border bg-ds-bg block h-[6cqw] rounded-[0.6cqw] border p-[1cqw]"
          >
            <Bar w="55%" c="bg-ds-text/50" h="0.9cqw" />
            <span className="mt-[0.8cqw] block">
              <Bar w="80%" h="0.8cqw" />
            </span>
          </span>
        ))}
      </div>
      <span
        className={`${mono} text-ds-muted absolute right-[2.6cqw] bottom-[1.2cqw] text-[1.4cqw]`}
      >
        © {brand}
      </span>
    </div>
  )
}

export function AgencyHeroLayers() {
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const [active, setActive] = useState<number | null>(null)
  const [brand, setBrand] = useState(0)
  const { brandName: custom, setBrandName: setCustom } = useAgency()
  const hoverT = useRef(0)
  const [auto, setAuto] = useState(true)
  const [seen, setSeen] = useState(false)
  const [grabbing, setGrabbing] = useState(false)
  const holder = useRef<HTMLDivElement>(null)
  const rig = useRef<HTMLDivElement>(null)
  const reduced = useRef(false)
  const rot = useRef({ yaw: -27, pitch: 63, vy: 0, vp: 0 })
  const hov = useRef({ x: 0, y: 0 })
  const sm = useRef({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; on: boolean; moved: boolean } | null>(null)
  const raf = useRef(0)
  // Where the rotation is easing to after a name is typed (null = free).
  const target = useRef<{ yaw: number; pitch: number } | null>(null)

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const t = window.setTimeout(() => setOpen(true), reduced.current ? 0 : 500)
    const el = holder.current
    const io = el
      ? new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 })
      : null
    if (el && io) io.observe(el)
    return () => {
      window.clearTimeout(t)
      io?.disconnect()
      cancelAnimationFrame(raf.current)
      raf.current = 0 // a stale id would make kick() think a loop is still running
      window.clearTimeout(hoverT.current)
    }
  }, [])

  // Explode / assemble on its own while in view and untouched.
  useEffect(() => {
    if (!auto || !seen || active !== null || hover !== null || reduced.current) return
    const t = window.setInterval(() => {
      setOpen((o) => {
        if (!o) setBrand((b) => (b + 1) % BRANDS.length)
        return !o
      })
    }, 5200)
    return () => window.clearInterval(t)
  }, [auto, seen, active, hover])

  // One rAF loop owns the rotation. Drag sets velocity, release coasts to a
  // stop, mouse hover adds a small eased lean. Written straight to CSS vars.
  const loop = () => {
    const r = rot.current
    const h = hov.current
    const m = sm.current
    const t = target.current
    if (t && !drag.current?.on) {
      r.yaw += (t.yaw - r.yaw) * 0.14
      r.pitch += (t.pitch - r.pitch) * 0.14
      r.vy = r.vp = 0
      if (Math.abs(t.yaw - r.yaw) + Math.abs(t.pitch - r.pitch) < 0.2) target.current = null
    } else if (!drag.current?.on) {
      r.yaw += r.vy
      r.pitch = Math.min(90, Math.max(0, r.pitch + r.vp))
      r.vy *= 0.88
      r.vp *= 0.88
    }
    m.x += (h.x - m.x) * 0.09
    m.y += (h.y - m.y) * 0.09
    rig.current?.style.setProperty('--rz', `${(r.yaw + m.x * 9).toFixed(2)}deg`)
    rig.current?.style.setProperty('--rx', `${(r.pitch - m.y * 5).toFixed(2)}deg`)
    const busy =
      !!target.current ||
      drag.current?.on ||
      Math.abs(r.vy) + Math.abs(r.vp) > 0.03 ||
      Math.abs(h.x - m.x) + Math.abs(h.y - m.y) > 0.003
    raf.current = busy ? requestAnimationFrame(loop) : 0
  }
  const kick = () => {
    if (!raf.current) raf.current = requestAnimationFrame(loop)
  }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, on: false, moved: false }
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (d && e.buttons) {
      const dx = e.clientX - d.x
      const dy = e.clientY - d.y
      if (!d.on && Math.hypot(dx, dy) > 5) {
        d.on = true
        d.moved = true
        target.current = null
        setGrabbing(true)
        window.clearTimeout(hoverT.current)
        setHover(null)
        setAuto(false)
        e.currentTarget.setPointerCapture(e.pointerId)
      }
      if (d.on) {
        const r = rot.current
        r.yaw -= dx * 0.5
        r.pitch = Math.min(90, Math.max(0, r.pitch - dy * 0.4))
        r.vy = -dx * 0.5
        r.vp = -dy * 0.4
        d.x = e.clientX
        d.y = e.clientY
        kick()
      }
      return
    }
    if (reduced.current || e.pointerType !== 'mouse') return
    const b = e.currentTarget.getBoundingClientRect()
    hov.current = {
      x: ((e.clientX - b.left) / b.width - 0.5) * 2,
      y: ((e.clientY - b.top) / b.height - 0.5) * 2,
    }
    kick()
  }
  const onUp = () => {
    if (drag.current?.on) {
      drag.current.on = false
      setGrabbing(false)
      kick()
    }
  }
  const onLeave = () => {
    hov.current = { x: 0, y: 0 }
    kick()
  }
  // a drag must not count as a click on a layer
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current?.moved) {
      e.stopPropagation()
      drag.current.moved = false
    }
  }
  const onKey = (e: React.KeyboardEvent) => {
    const r = rot.current
    const k = e.key
    if (k === 'ArrowLeft') r.yaw += 5
    else if (k === 'ArrowRight') r.yaw -= 5
    else if (k === 'ArrowUp') r.pitch = Math.min(90, r.pitch + 5)
    else if (k === 'ArrowDown') r.pitch = Math.max(0, r.pitch - 5)
    else if (k === 'Home') return reset()
    else return
    e.preventDefault()
    kick()
  }
  function reset() {
    target.current = null
    rot.current = { yaw: -27, pitch: 63, vy: 0, vp: 0 }
    kick()
  }

  const focus = hover ?? active
  const gap = open ? GAP_OPEN : GAP_SHUT
  const b = custom.trim() || BRANDS[brand]

  // Layers overlap in projection, so a cursor near an edge can sit over two of
  // them. Switching only after a short pause stops the highlight flickering.
  const hoverTo = (n: number | null) => {
    window.clearTimeout(hoverT.current)
    hoverT.current = window.setTimeout(() => setHover(n), n === null ? 160 : 90)
  }

  // Typing a name: put the pieces together and turn the live page to face the
  // reader, so the name is readable on it. Rotation takes the shortest way round.
  function typeName(v: string) {
    setCustom(v.slice(0, 22))
    if (!v.trim()) return
    setAuto(false)
    setActive(null)
    setOpen(false)
    target.current = { yaw: Math.round(rot.current.yaw / 360) * 360, pitch: 0 }
    kick()
  }

  function choose(n: number) {
    setAuto(false)
    setOpen(true)
    setActive((a) => (a === n ? null : n))
  }

  return (
    <div className="min-w-0">
      <div
        ref={holder}
        className={cn('al-holder', grabbing && 'is-grabbing')}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={onLeave}
        onClickCapture={onClickCapture}
        onDoubleClick={reset}
        onKeyDown={onKey}
        tabIndex={0}
        role="group"
        aria-label="Layer drawing. Arrow keys rotate it, Home resets the angle."
      >
        <div className="al-objwrap">
          <div
            ref={rig}
            className="al-rig"
            role="img"
            aria-label="Exploded drawing of a delivered landing page in five layers: design, markup, styles, tracking and the live page"
          >
            <div
              className="al-stack"
              style={{ '--gap': `${gap}cqw`, '--mid': `${gap * 2}cqw` } as CSSProperties}
            >
              {[
                ['13%', '27%'],
                ['87%', '27%'],
                ['13%', '73%'],
                ['87%', '73%'],
              ].map(([l, t]) => (
                <span
                  key={l + t}
                  className="al-rail"
                  style={
                    {
                      left: l,
                      top: t,
                      '--rail': `${GAP_OPEN * (LAYERS.length - 1)}cqw`,
                      '--open': open ? 1 : 0.03,
                    } as CSSProperties
                  }
                />
              ))}
              {LAYERS.map((l, n) => (
                <div
                  key={l.id}
                  className="al-plane"
                  data-on={focus === n ? '' : undefined}
                  data-dim={focus !== null && focus !== n ? '' : undefined}
                  style={{ '--z': `${n * gap + (active === n ? 3.5 : 0)}cqw` } as CSSProperties}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && hoverTo(n)}
                  onPointerLeave={() => hoverTo(null)}
                  onClick={() => choose(n)}
                >
                  <div
                    className="relative h-[82%] w-[82%] origin-top-left scale-[1.22]"
                    aria-hidden="true"
                  >
                    <PlaneBody id={l.id} brand={b} />
                  </div>
                  <span className="text-ds-accent-strong bg-ds-bg/90 absolute bottom-[1.4cqw] left-[2cqw] rounded-[0.5cqw] px-[1.1cqw] py-[0.5cqw] font-mono text-[1.8cqw] leading-none font-semibold">
                    0{n + 1} {l.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* stage controls live on the drawing, not under it */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-2">
          <span />
          <div
            className="border-ds-border2 bg-ds-bg/90 pointer-events-auto flex overflow-hidden rounded-md border font-mono text-xs"
            role="group"
            aria-label="View"
          >
            {(
              [
                ['assembled', false],
                ['exploded', true],
              ] as const
            ).map(([label, v]) => (
              <button
                key={label}
                type="button"
                aria-pressed={open === v}
                onClick={() => {
                  setAuto(false)
                  setOpen(v)
                }}
                className={cn(
                  'min-h-9 px-2.5 transition-colors',
                  open === v
                    ? 'bg-ds-accent/15 text-ds-accent-strong'
                    : 'text-ds-muted hover:text-ds-text'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* the same five layers as real buttons, so keyboard and touch get the
          interaction too */}
      <div
        className="border-ds-border mt-2 flex [scrollbar-width:none] overflow-x-auto rounded-md border font-mono text-xs"
        role="group"
        aria-label="Layers"
      >
        {LAYERS.map((l, n) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={active === n}
            onClick={() => choose(n)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(n)}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover(n)}
            onBlur={() => setHover(null)}
            className={cn(
              'border-ds-border min-h-10 flex-1 border-l px-2.5 whitespace-nowrap transition-colors first:border-l-0',
              focus === n
                ? 'bg-ds-accent/10 text-ds-accent-strong'
                : 'text-ds-muted hover:text-ds-text'
            )}
          >
            <span className="mr-1 opacity-60">0{n + 1}</span>
            {l.label}
          </button>
        ))}
      </div>
      <p
        key={focus ?? 'idle'}
        className="ab-swap text-ds-muted mt-3 min-h-[3.2em] text-sm leading-relaxed"
        aria-live="polite"
      >
        {focus !== null ? (
          <>
            <span className="text-ds-text font-medium">{LAYERS[focus].label}. </span>
            {LAYERS[focus].text}
          </>
        ) : (
          'Five layers, one fixed price. Drag to turn it, tap a layer to see what is in it.'
        )}
      </p>
      <label className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs">
        <span className="text-ds-muted shrink-0">try your name</span>
        <input
          value={custom}
          onChange={(e) => typeName(e.target.value)}
          placeholder="Your agency name"
          maxLength={22}
          className="border-ds-border2 bg-ds-surface text-ds-text placeholder:text-ds-muted/70 focus-visible:border-ds-accent min-h-9 w-full min-w-0 flex-1 rounded-md border px-2.5 outline-none sm:max-w-56"
        />
      </label>
    </div>
  )
}

/** "your" in the page headline. It stays "your" until a name is typed into the
    drawing, then rolls over to "<name>'s", so the white-label promise is shown
    in the headline itself. Server-rendered as "your", so the h1 never starts empty. */
export function AgencyBrandWord() {
  const { brandName } = useAgency()
  const name = brandName.trim()
  if (!name) return <>your</>
  return (
    <span key={name} className="ab-roll inline-block">
      {name}
      {'’'}s
    </span>
  )
}
