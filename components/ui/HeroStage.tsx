'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

type View = 'design' | 'code' | 'live'
const VIEWS: View[] = ['design', 'code', 'live']
const KEYS = ['fast', 'acc', 'last'] as const
const IND_COLOR = {
  fast: 'var(--color-ds-accent)',
  acc: 'var(--color-ds-success)',
  last: 'var(--color-ds-purple)',
}
const CYCLE_MS = 4200
const RESUME_MS = 6000 // auto-play picks up again after this long without interaction
const INTRO = { toCode: 1300, toLive: 2900 } // design → code → live, every home page load (>=1024px)
// The tab underline's laid-out width (w-[100px] in HeroSection); it is scaled
// to each tab's width, so moving it never triggers a layout.
const IND_BASE_PX = 100

// Restart a running CSS animation from 0 without the remove/reflow/re-add trick
const restart = (a: Animation) => {
  a.cancel()
  a.play()
}

// Run after the browser has painted the next frame. Hydration often finishes
// before the first paint, so mount work done synchronously (measuring, starting
// animations) delays the hero's first paint — and with it LCP.
const afterNextPaint = (fn: () => void) => {
  let t: number | undefined
  const raf = requestAnimationFrame(() => {
    t = window.setTimeout(fn, 0)
  })
  return () => {
    cancelAnimationFrame(raf)
    window.clearTimeout(t)
  }
}

type RGB = [number, number, number]

// A token can be hex, rgb(), hsl(), a name or color-mix() — e.g. after editing it
// in DevTools. Let the browser resolve it: a probe's computed `color` is always
// rgb()/color(srgb ...), whatever was typed.
const toRgb = (probe: HTMLElement, value: string): RGB | null => {
  probe.style.color = ''
  probe.style.color = value
  if (!probe.style.color) return null // invalid CSS colour
  const c = getComputedStyle(probe).color
  const n = c.match(/-?[\d.]+/g)?.map(Number)
  if (!n || n.length < 3) return null
  return (c.startsWith('color(') ? n.slice(0, 3).map((v) => v * 255) : n.slice(0, 3)) as RGB
}

// WCAG 2 relative-luminance contrast.
const lum = ([r8, g8, b8]: RGB) => {
  const [r, g, b] = [r8, g8, b8].map((c) => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: RGB, b: RGB) => {
  const [x, y] = [lum(a), lum(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/**
 * Behaviour for the home hero; all markup comes from HeroSection (server).
 * - Every home page load (>=1024px): design → code → live intro over the live hero
 *   (the inline script in HeroSection already raised the design overlay
 *   before first paint). Later visits and reduced motion start on Live.
 * - "View as" switch: Design / Code / Live on demand.
 * - The three words and the evidence panel tabs stay in sync and auto-cycle;
 *   hovering a word or clicking a tab takes over, and auto-play resumes after
 *   RESUME_MS of quiet.
 */
export function HeroStage({
  design,
  code,
  children,
}: {
  design: ReactNode
  code: ReactNode
  children: ReactNode
}) {
  const [view, setView] = useState<View>('live')
  const stage = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const ind = useRef<HTMLSpanElement>(null)
  const viewRef = useRef<View>('live')
  const startCycle = useRef<() => void>(() => {})
  const stopCycle = useRef<() => void>(() => {})

  // Switch indicator follows the selected view
  useEffect(() => {
    viewRef.current = view
    // Measure inside the frame (not straight after the state change), so the
    // read doesn't force an extra layout
    const raf = requestAnimationFrame(() => {
      const btn = bar.current?.querySelector<HTMLButtonElement>(`[data-view="${view}"]`)
      if (btn && ind.current) {
        ind.current.style.left = `${btn.offsetLeft}px`
        ind.current.style.width = `${btn.offsetWidth}px`
      }
    })
    if (view === 'live') startCycle.current()
    else stopCycle.current()
    return () => cancelAnimationFrame(raf)
  }, [view])

  // Words ↔ tabs ↔ panel views, auto-cycling, live contrast
  useEffect(() => {
    const root = stage.current
    if (!root) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const panel = root.querySelector<HTMLElement>('.hero-panel')
    const words = [...root.querySelectorAll<HTMLElement>('.hero-w')]
    const tabs = [...root.querySelectorAll<HTMLButtonElement>('.hero-tab')]
    const views = [...root.querySelectorAll<HTMLElement>('.hero-view')]
    const tabInd = root.querySelector<HTMLElement>('.hero-ind')
    let cur = 0
    let timer: number | undefined
    let resume: number | undefined
    // Tab geometry, measured once (and on resize) rather than read on every
    // cycle — a read right after the class changes below forces a layout.
    const measureTabs = () => tabs.map((t) => [t.offsetLeft, t.offsetWidth] as const)
    let tabBoxes: ReturnType<typeof measureTabs> = []

    // settle: place the tab underline/views without playing anything (the
    // first paint and resizes). Any other call marks the panel as played, and
    // only then do the view wipes run (globals.css) — on load the hero sits
    // still, so it isn't still changing after the page has painted.
    const activate = (n: number, fromUser = false, settle = false) => {
      cur = n
      const k = KEYS[n]
      if (!settle) panel?.setAttribute('data-played', '')
      for (const w of settle ? [] : words) {
        const on = w.dataset.k === k && !reduced
        // Same word again: restart its animations without a forced reflow
        if (on && w.classList.contains('on')) {
          w.getAnimations({ subtree: true }).forEach(restart)
        }
        w.classList.toggle('on', on)
      }
      tabs.forEach((t, i) => {
        const on = t.dataset.k === k
        t.setAttribute('aria-selected', String(on))
        t.tabIndex = on ? 0 : -1
        const box = tabBoxes[i]
        if (on && tabInd && box) {
          // transform, not left/width: the underline moves on the compositor
          tabInd.style.transform = `translateX(${box[0]}px) scaleX(${box[1] / IND_BASE_PX})`
          tabInd.style.setProperty('--c', IND_COLOR[k])
          tabInd.firstElementChild?.getAnimations().forEach(restart)
        }
      })
      views.forEach((v) => {
        const on = v.dataset.k === k
        v.classList.toggle('on', on)
        v.inert = !on
      })
      if (fromUser) {
        stop()
        window.clearTimeout(resume)
        resume = window.setTimeout(start, RESUME_MS)
      }
    }
    const stop = () => {
      window.clearInterval(timer)
      panel?.removeAttribute('data-cycling')
    }
    const start = () => {
      stop()
      // The cycle is decorative: it waits for the first interaction, like the
      // other loops (see ENGAGE_INIT_SCRIPT in app/layout.tsx).
      const engaged = document.documentElement.hasAttribute('data-engaged')
      if (reduced || viewRef.current !== 'live' || !engaged) return
      panel?.setAttribute('data-cycling', '')
      panel?.style.setProperty('--cycle', `${CYCLE_MS}ms`)
      // First start after load: the settled view stays put (the countdown bar
      // starts on its own via [data-cycling]); motion begins with the next step.
      activate(cur, false, !panel?.hasAttribute('data-played'))
      timer = window.setInterval(() => activate((cur + 1) % KEYS.length), CYCLE_MS)
    }
    startCycle.current = start
    stopCycle.current = stop

    const onWord = (e: Event) =>
      activate(
        KEYS.indexOf((e.currentTarget as HTMLElement).dataset.k as (typeof KEYS)[number]),
        true
      )
    words.forEach((w) => w.addEventListener('mouseenter', onWord))
    tabs.forEach((t) => t.addEventListener('click', onWord))
    const onTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      const n = (cur + (e.key === 'ArrowRight' ? 1 : KEYS.length - 1)) % KEYS.length
      activate(n, true)
      tabs[n]?.focus()
    }
    tabs.forEach((t) => t.addEventListener('keydown', onTabKey))

    // Live contrast from the page's own colour tokens. Re-measured on theme
    // change AND polled, so editing a token in DevTools updates the numbers
    // (a stylesheet edit fires no DOM event to observe). Only touches the DOM
    // when a token actually changed.
    const probe = document.createElement('span')
    probe.hidden = true
    document.body.appendChild(probe)
    let lastSig = ''
    const measure = () => {
      const css = getComputedStyle(document.documentElement)
      const tok = (n: string) => css.getPropertyValue(n).trim()
      const pairs: Record<string, [string, string]> = {
        text: [tok('--color-ds-text'), tok('--color-ds-bg')],
        muted: [tok('--color-ds-muted'), tok('--color-ds-bg')],
        link: [tok('--color-ds-accent'), tok('--color-ds-bg')],
        btn: ['#ffffff', tok('--color-ds-cta')],
      }
      const sig = JSON.stringify(pairs)
      if (sig === lastSig) return
      lastSig = sig
      root.querySelectorAll<HTMLElement>('[data-pair]').forEach((row) => {
        const [fgRaw, bgRaw] = pairs[row.dataset.pair ?? ''] ?? []
        const fg = fgRaw && toRgb(probe, fgRaw)
        const bg = bgRaw && toRgb(probe, bgRaw)
        if (!fg || !bg) return
        const r = contrast(fg, bg)
        const sw = row.querySelector<HTMLElement>('.hero-sw')
        if (sw) {
          sw.style.color = fgRaw
          sw.style.background = bgRaw
        }
        const ratio = row.querySelector('.hero-ratio')
        if (ratio) ratio.textContent = `${r.toFixed(1)} : 1`
        const grade = row.querySelector<HTMLElement>('.hero-grade')
        if (grade) {
          const lv = r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'fail'
          grade.textContent = lv
          grade.className = `hero-grade ml-2 rounded-md px-1.5 py-0.5 text-[13px] ${
            lv === 'AAA'
              ? 'bg-ds-success/20 text-ds-success'
              : lv === 'AA'
                ? 'bg-ds-accent/20 text-ds-accent-strong'
                : 'bg-ds-warning/20 text-ds-warning-strong'
          }`
        }
      })
    }
    const themeWatch = new MutationObserver(measure)
    themeWatch.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'style'],
    })
    // 5 custom-property reads; skipped while the tab is hidden
    const tokenPoll = window.setInterval(() => {
      if (!document.hidden) measure()
    }, 400)

    // The words, tabs and contrast badges are already server-rendered; starting
    // them one frame late is invisible, starting them before the first paint is
    // not free.
    const cancelBoot = afterNextPaint(() => {
      tabBoxes = measureTabs()
      measure()
      activate(0, false, true)
      start()
    })
    const html = document.documentElement
    const engageWatch = new MutationObserver(() => {
      if (!html.hasAttribute('data-engaged')) return
      engageWatch.disconnect()
      start()
    })
    if (!html.hasAttribute('data-engaged')) {
      engageWatch.observe(html, { attributes: true, attributeFilter: ['data-engaged'] })
    }
    const onResize = () => {
      tabBoxes = measureTabs()
      activate(cur, false, true)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelBoot()
      engageWatch.disconnect()
      stop()
      window.clearTimeout(resume)
      themeWatch.disconnect()
      window.clearInterval(tokenPoll)
      probe.remove()
      window.removeEventListener('resize', onResize)
      words.forEach((w) => w.removeEventListener('mouseenter', onWord))
      tabs.forEach((t) => {
        t.removeEventListener('click', onWord)
        t.removeEventListener('keydown', onTabKey)
      })
    }
  }, [])

  // Intro on every home page load (>=1024px): design (already up from first
  // paint) → code → live. It used to play once per tab session.
  useEffect(() => {
    const html = document.documentElement
    if (!html.hasAttribute('data-hero-intro')) return
    const t0 = window.setTimeout(() => setView('design'), 0)
    const t1 = window.setTimeout(() => {
      setView('code')
      html.removeAttribute('data-hero-intro')
    }, INTRO.toCode)
    const t2 = window.setTimeout(() => setView('live'), INTRO.toLive)
    return () => {
      ;[t0, t1, t2].forEach(window.clearTimeout)
      html.removeAttribute('data-hero-intro')
    }
  }, [])

  // Restart the code typing whenever Code is shown
  useEffect(() => {
    if (view !== 'code') return
    stage.current
      ?.querySelectorAll<HTMLElement>('.hero-ln')
      .forEach((l) => l.getAnimations().forEach(restart))
  }, [view])

  const choose = (v: View) => {
    document.documentElement.removeAttribute('data-hero-intro')
    setView(v)
  }

  return (
    <div>
      <div
        ref={bar}
        role="group"
        aria-label="View this hero as"
        // max-w-full + overflow-x-auto: on watch-size screens (~200px) the
        // three buttons can't fit, so the switch scrolls within itself
        // instead of pushing the whole page sideways.
        className="border-ds-border bg-ds-surface relative inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-xl border p-1"
      >
        <span className="text-ds-muted px-2 font-mono text-[13px] tracking-wider uppercase max-[400px]:hidden">
          view as
        </span>
        <span
          ref={ind}
          aria-hidden="true"
          className="hero-vb-ind border-ds-border2 bg-ds-surface2 absolute top-1 bottom-1 rounded-lg border"
          style={{ left: 0, width: 0 }}
        />
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            data-view={v}
            aria-pressed={view === v}
            onClick={() => choose(v)}
            className="text-ds-muted aria-pressed:text-ds-text hover:text-ds-text relative z-[1] rounded-lg px-3.5 py-1.5 text-[13px] font-semibold capitalize transition-colors max-[340px]:px-2.5"
          >
            {v}
          </button>
        ))}
      </div>

      <div ref={stage} className="hero-stage" data-view={view}>
        {children}
        <div className="hero-ov hero-ov-design" aria-hidden="true" inert>
          {design}
        </div>
        <div className="hero-ov hero-ov-code" aria-hidden="true" inert>
          {code}
        </div>
      </div>
    </div>
  )
}
