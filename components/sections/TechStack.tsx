'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from 'react'
import {
  TECH_GROUPS,
  TECH_LOG,
  buildTechSkills,
  techMarkInner,
  techMarkSvg,
  type TechEffect,
  type TechSkill,
} from '@/lib/site/techStack'
import type { TechSceneHandle } from '@/lib/three/techScene'
import './TechStack.css'

/**
 * About page "Tech I use". A 3D ring of skill tiles around a gem (loaded only
 * when the section nears the viewport), a joystick to move it, and an
 * illustrative sample page that shows what each skill adds to a page.
 *
 * The 3D box is decoration. The grouped list at the bottom is the real,
 * accessible version of the same thing: every skill is a button, with the same
 * hover/keep behaviour, and works with no WebGL, no JS-heavy 3D and no pointer.
 */

function Mark({ skill, className }: { skill: TechSkill; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill={skill.brand ? skill.color : 'none'}
      stroke={skill.brand ? undefined : skill.color}
      strokeWidth={skill.brand ? undefined : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: techMarkInner(skill) }}
    />
  )
}

/** The page theme is whatever --color-ds-bg resolves to (explicit toggle or system). */
function isLightTheme() {
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--color-ds-bg').trim()
  return /^#f/i.test(bg)
}
function subscribeTheme(cb: () => void) {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class'],
  })
  const mq = window.matchMedia('(prefers-color-scheme: light)')
  mq.addEventListener('change', cb)
  return () => {
    mo.disconnect()
    mq.removeEventListener('change', cb)
  }
}

export function TechStack({ tailwindLabel }: { tailwindLabel: string }) {
  const skills = useMemo(() => buildTechSkills(tailwindLabel), [tailwindLabel])
  const [pinned, setPinned] = useState<ReadonlySet<number>>(() => new Set())
  const [hover, setHover] = useState<number | null>(null)
  // Mouse drag-to-scroll for the group row (touch and trackpad scroll natively); same idea as
  // the testimonials slider. Window listeners, not pointer capture, so chip clicks still land.
  const rowRef = useRef<HTMLDivElement>(null)
  const dragged = useRef(false)
  const [edge, setEdge] = useState({ prev: false, next: true })
  const syncEdge = () => {
    const el = rowRef.current
    if (el)
      setEdge({
        prev: el.scrollLeft > 4,
        next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
      })
  }
  const nudgeRow = (dir: 1 | -1) =>
    rowRef.current?.scrollBy({ left: dir * 280, behavior: 'smooth' })
  const rowDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = rowRef.current
    if (!el || e.pointerType !== 'mouse' || e.button !== 0) return
    const x0 = e.clientX
    const left0 = el.scrollLeft
    dragged.current = false
    const move = (ev: globalThis.PointerEvent) => {
      if (Math.abs(ev.clientX - x0) > 4) {
        dragged.current = true
        el.style.scrollSnapType = 'none'
      }
      if (dragged.current) el.scrollLeft = left0 - (ev.clientX - x0)
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.style.scrollSnapType = ''
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  const rowClick = (e: React.MouseEvent) => {
    if (dragged.current) {
      e.preventDefault()
      e.stopPropagation()
      dragged.current = false
    }
  }
  const [last, setLast] = useState<number | null>(null)
  const [noWebgl, setNoWebgl] = useState(false)
  const light = useSyncExternalStore(subscribeTheme, isLightTheme, () => false)

  const pinnedRef = useRef(pinned)
  const hoverRef = useRef(hover)
  useEffect(() => {
    pinnedRef.current = pinned
    hoverRef.current = hover
  }, [pinned, hover])

  const toggle = useCallback((i: number) => {
    setPinned((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
    setLast(i)
  }, [])

  // ── 3D scene: created the first time the box nears the viewport ──
  const viewRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<TechSceneHandle | null>(null)
  useEffect(() => {
    const host = viewRef.current
    if (!host) return
    let cancelled = false
    let started = false
    const marks = skills.map((s) => techMarkSvg(s, light))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    async function start(el: HTMLDivElement) {
      started = true
      const { mountTechScene } = await import('@/lib/three/techScene')
      if (cancelled) return
      const handle = mountTechScene({
        host: el,
        marks,
        reducedMotion: reduced,
        light,
        getPinned: () => pinnedRef.current,
        getHover: () => hoverRef.current,
        onHover: setHover,
        onToggle: toggle,
      })
      if (!handle) setNoWebgl(true)
      else sceneRef.current = handle
    }
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0].isIntersecting
        if (visible && !started) void start(host)
        sceneRef.current?.setActive(visible)
      },
      { rootMargin: '200px' }
    )
    io.observe(host)
    return () => {
      cancelled = true
      io.disconnect()
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [skills, toggle, light])

  // ── one-time demo: when the sample page first scrolls into view it builds itself, so a
  // visitor sees what the marks do before touching anything. Any interaction cancels it. ──
  const mpRef = useRef<HTMLDivElement>(null)
  const touched = useRef(false)
  useEffect(() => {
    const el = mpRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timers: number[] = []
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        skills.forEach((_, i) =>
          timers.push(
            window.setTimeout(
              () => {
                if (touched.current) return
                setPinned((prev) => new Set(prev).add(i))
                setLast(i)
              },
              500 + i * 110
            )
          )
        )
        timers.push(
          window.setTimeout(
            () => {
              if (touched.current) return
              setPinned(new Set())
              setLast(null)
            },
            500 + skills.length * 110 + 1800
          )
        )
      },
      { threshold: 0.6 }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      timers.forEach(window.clearTimeout)
    }
  }, [skills])

  // ── joystick: drag the knob; held position keeps the ring moving ──
  const joyRef = useRef<HTMLDivElement>(null)
  const joyMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = joyRef.current
    if (!el || !el.classList.contains('is-held')) return
    const r = el.getBoundingClientRect()
    const max = r.width / 2 - 20
    let dx = e.clientX - (r.left + r.width / 2)
    let dy = e.clientY - (r.top + r.height / 2)
    const d = Math.hypot(dx, dy)
    if (d > max) {
      dx *= max / d
      dy *= max / d
    }
    el.style.setProperty('--jx', `${dx}px`)
    el.style.setProperty('--jy', `${dy}px`)
    sceneRef.current?.setInput(dx / max, dy / max)
  }
  const joyDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.classList.add('is-held')
    joyMove(e)
  }
  const joyUp = () => {
    const el = joyRef.current
    if (!el) return
    el.classList.remove('is-held')
    el.style.setProperty('--jx', '0px')
    el.style.setProperty('--jy', '0px')
    sceneRef.current?.setInput(0, 0)
  }
  const joyKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }
    const m = map[e.key]
    if (!m) return
    e.preventDefault()
    sceneRef.current?.nudge(m[0], m[1])
  }

  // ── what the sample page shows: kept skills, plus whatever is hovered ──
  const active = useMemo(() => {
    const s = new Set<TechEffect>()
    pinned.forEach((i) => s.add(skills[i].effect))
    if (hover !== null) s.add(skills[hover].effect)
    return s
  }, [pinned, hover, skills])
  const dataOn = [...active].join(' ')
  const shown = hover ?? last
  const hovered = hover !== null ? skills[hover] : null

  return (
    <div
      onPointerDownCapture={() => (touched.current = true)}
      onKeyDownCapture={() => (touched.current = true)}
    >
      <p className="text-ds-muted mt-4 max-w-[78ch] text-sm leading-relaxed">
        Spin the ring with the joystick or by dragging it, hover a mark to see what it adds to a
        sample page, click to keep it. The sample page illustrates what each tool does; it is not a
        claim about a real page. The list below is the same thing as plain buttons.
      </p>

      <div className="ts-grid mt-8">
        {/* 3D box ─────────────────────────────────────────────── */}
        <div className="ts-cloud">
          <div ref={viewRef} className="ts-view">
            <p className="ts-label">Drag or use the joystick · hover to preview · click to keep</p>
            {hovered && (
              <div className="ts-name" aria-hidden="true">
                <i style={{ '--c': hovered.color } as React.CSSProperties} />
                <span>{hovered.name}</span>
              </div>
            )}
            {noWebgl && (
              <div className="ts-fallback" aria-hidden="true">
                {skills.map((s) => (
                  <span key={s.name}>
                    <Mark skill={s} />
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="ts-dock">
            <div
              ref={joyRef}
              className="ts-joy"
              role="application"
              tabIndex={0}
              aria-label="Joystick. Drag the knob, or use the arrow keys, to spin and tilt the ring."
              onPointerDown={joyDown}
              onPointerMove={joyMove}
              onPointerUp={joyUp}
              onPointerCancel={joyUp}
              onKeyDown={joyKey}
            >
              <i />
              <i />
              <i />
              <i />
              <span className="ts-knob" />
            </div>
            <span className="ts-hint" aria-hidden="true">
              joystick · arrow keys too
            </span>
          </div>
        </div>

        {/* Sample page window ─────────────────────────────────── */}
        <div ref={mpRef} className="ts-mp">
          <div className="ts-bar" aria-hidden="true">
            <i />
            <i />
            <i />
            <span>sample-page.html · illustration</span>
          </div>
          <div className="ts-meter">
            <span aria-hidden="true">
              {pinned.size} / {skills.length}
            </span>
            <u aria-hidden="true">
              <b style={{ width: `${(pinned.size / skills.length) * 100}%` }} />
            </u>
            <button
              type="button"
              className="is-primary"
              onClick={() => {
                setPinned(new Set(skills.map((_, i) => i)))
              }}
            >
              build all
            </button>
            <button
              type="button"
              onClick={() => {
                setPinned(new Set())
              }}
            >
              reset
            </button>
          </div>
          <div className="ts-stagebox" aria-hidden="true">
            <div
              className="ts-pv"
              data-on={dataOn}
              style={active.has('resp') ? { maxWidth: 340 } : undefined}
            >
              <div className="ts-empty">&lt;empty /&gt; pick HTML first</div>
              <div className="ts-real">
                <div className="ts-head">
                  <div>
                    <h3>Landing page</h3>
                    <p>One clear promise, one button, three reasons to trust it.</p>
                  </div>
                  <div className="ts-score">
                    <svg viewBox="0 0 64 64">
                      <circle className="bg" cx="32" cy="32" r="28" />
                      <circle className="fg" cx="32" cy="32" r="28" />
                    </svg>
                    90
                  </div>
                </div>
                <div className="ts-row">
                  <button className="ts-btn" type="button" tabIndex={-1}>
                    Get started
                  </button>
                  <div className="ts-cls">
                    <i>rounded-full</i>
                    <i>bg-ds-accent</i>
                    <i>px-4 py-2</i>
                  </div>
                </div>
                <ul>
                  <li>Fast</li>
                  <li>Accessible</li>
                  <li>Tested</li>
                </ul>
              </div>
              <div className="ts-fxrow">
                <span className="ts-fx ts-fx-design">spacing 8 · 16 · 24</span>
                <span className="ts-fx ts-fx-a11y">AA contrast · focus ring</span>
                <span className="ts-fx ts-fx-seo">JSON-LD · sitemap.xml</span>
                <span className="ts-fx ts-fx-perf">Lighthouse target ≥ 90</span>
              </div>
            </div>
          </div>
          <div className="ts-log" aria-hidden="true">
            {TECH_LOG.map((row) => (
              <div key={row.effect} className={active.has(row.effect) ? 'ts-lg is-on' : 'ts-lg'}>
                <span className="ck">✓</span>
                <b>{row.name}</b>
                <span className="t">{row.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* The accessible version: every skill is a real button. One scrolling row of group cards. */}
      <div className="mt-6 hidden items-center justify-between gap-4 lg:flex">
        <p className="text-ds-muted font-mono text-[12px]">
          Drag, scroll or use the arrows — {TECH_GROUPS.length} groups, {skills.length} marks
        </p>
        <div className="flex gap-2">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              className="ts-arrow"
              aria-label={dir === 1 ? 'Show next groups' : 'Show previous groups'}
              disabled={dir === 1 ? !edge.next : !edge.prev}
              onClick={() => nudgeRow(dir)}
            >
              {dir === 1 ? '→' : '←'}
            </button>
          ))}
        </div>
      </div>
      <div
        ref={rowRef}
        className="snap-row slider-cursor mt-3 select-none lg:mt-3"
        style={edge.next ? { maskImage: 'linear-gradient(90deg,#000 94%,transparent)' } : undefined}
        onScroll={syncEdge}
        onPointerDown={rowDown}
        onClickCapture={rowClick}
        onDragStart={(e) => e.preventDefault()}
      >
        {TECH_GROUPS.map((group, gi) => (
          <div
            key={group}
            className="snap-item border-ds-border bg-ds-surface/60 rounded-card border p-4 sm:w-[260px]"
          >
            <h3 className="text-ds-muted mb-3 font-mono text-[12px] tracking-[0.08em] uppercase">
              {group}
            </h3>
            <div className="flex flex-col gap-2">
              {skills.map((s, i) =>
                s.group === gi ? (
                  <button
                    key={s.name}
                    type="button"
                    className="ts-chip w-full"
                    style={{ '--c': s.color } as React.CSSProperties}
                    aria-pressed={pinned.has(i)}
                    onClick={() => toggle(i)}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                  >
                    <Mark skill={s} />
                    {s.name}
                  </button>
                ) : null
              )}
            </div>
          </div>
        ))}
      </div>
      <p
        className="text-ds-muted mt-5 min-h-[68px] text-sm sm:min-h-[48px] lg:min-h-[44px]"
        aria-live="polite"
      >
        <span className="border-ds-border2 block border-l-2 pl-3.5">
          {shown !== null ? (
            <>
              <strong className="text-ds-text">{skills[shown].name}</strong> — {skills[shown].proof}
            </>
          ) : (
            <>Hover or tap a skill to read where it was used.</>
          )}
        </span>
      </p>
    </div>
  )
}
