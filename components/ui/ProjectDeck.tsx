'use client'

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { Button } from './Button'

export interface DeckCard {
  slug: string
  title: string
  /** The project's own colour — tints the card's edge, top bar and glow */
  brandColor: string
  front: ReactNode
  back: ReactNode
}

interface ProjectDeckProps {
  cards: DeckCard[]
  label: string
}

// [x, y, rotate, scale, turn] per stack position; turn is the 3D rotateY. Every card stays visible — the
// one sent to the back has to be seen landing there, or it just vanishes.
// Decks with more cards than poses reuse the last one.
type Pose = readonly [number, number, number, number, number]
const REST: readonly Pose[] = [
  [0, 0, 0, 1, 0],
  [28, -18, 3.5, 0.95, -12],
  [-27, -33, -4, 0.9, 12],
  [14, -43, 2, 0.85, -9],
  [-10, -54, -2, 0.81, 8],
  [0, -64, 0, 0.77, 0],
]
// Fanned out while a mouse is over the deck. x is scaled down on narrow decks.
const FAN: readonly Pose[] = [
  [0, -14, 0, 1.04, 0],
  [-188, 8, -5, 0.9, 32],
  [188, 8, 5, 0.9, -32],
  [-105, -34, -3, 0.8, 22],
  [105, -34, 3, 0.8, -22],
  [0, -56, 0, 0.76, 0],
]
const THROW_PX = 90 // drag further than this and the card goes to the back
const TAP_PX = 6 // moved less than this = a tap, which flips the card
// A move is two beats: the card slides out to the side (TUCK_MS), then the
// stack re-orders and it springs into its new place — behind the others for
// Next, in front of them for Back. That's what reads as "tucked under".
const TUCK_MS = 260
const FAN_ON_ARRIVAL_MS = 2400 // how long the deck stays fanned each time it scrolls into view (from 30% visible)

// Phones and tablets: no hover, and the fan-out kept sticking there (real
// devices fire hover/tap events an emulator doesn't), so touch never fans.
function canHover() {
  return window.matchMedia('(hover: hover)').matches
}

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * The home page's project "stash": a deck of cards you handle. Mouse over to
 * fan it out, drag the top card away to send it to the back, tap/click it to
 * flip it over. Keyboard: Enter/Space flips, ←/→ cycle; the buttons below do
 * the same for anyone who never discovers the drag.
 *
 * Positions are written straight to the DOM (CSS custom properties), never
 * through React props — a drag updates them every pointermove, and React would
 * otherwise not know to put them back. React only owns structure, order and
 * the flipped state; `layout()` re-applies positions after each change.
 */
export function ProjectDeck({ cards, label }: ProjectDeckProps) {
  const n = cards.length
  const [order, setOrder] = useState(() => cards.map((_, i) => i))
  const [flipped, setFlipped] = useState(false)
  // Back faces mount the first time their card is flipped, then stay. Six
  // backs were ~240 elements in the first render and hydration that nobody
  // sees until they flip; their links repeat the front's, so SEO loses nothing.
  const [opened, setOpened] = useState<number[]>([])
  const [fanned, setFanned] = useState(false)
  const [nudging, setNudging] = useState(true)
  const deckRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const drag = useRef<{ x0: number; y0: number; dx: number; dy: number } | null>(null)
  const focusTopAfterMove = useRef(false)
  const busy = useRef(false)
  // Back: the card that is about to come on top, which starts beside the stack
  const entering = useRef<HTMLDivElement | null>(null)

  const layout = useCallback(() => {
    const deck = deckRef.current
    // A card is mid-slide: re-laying out now would snap it back and overlap the stack.
    if (!deck || busy.current) return
    const k = Math.min(1, deck.clientWidth / 680)
    const poses = fanned ? FAN : REST
    order.forEach((ci, pos) => {
      const el = cardRefs.current[ci]
      if (!el) return
      const [x, y, r, s, turn] = poses[Math.min(pos, poses.length - 1)]
      el.dataset.state = ''
      el.style.setProperty('--x', `${x * k}px`)
      el.style.setProperty('--y', `${y}px`)
      el.style.setProperty('--r', `${r}deg`)
      el.style.setProperty('--s', String(s))
      el.style.setProperty('--ry', `${turn}deg`)
      el.style.zIndex = String(n - pos)
    })
  }, [order, fanned, n])

  useLayoutEffect(() => {
    layout()
    const el = entering.current
    if (el) {
      entering.current = null
      // Already on top (z-index) but parked beside the stack, no transition; then
      // let it spring into place. Coming from behind and jumping in front mid-flight
      // is what flashed and blended on real phones.
      const out = Math.min(el.offsetWidth * 0.82, (deckRef.current?.clientWidth ?? 400) * 0.5)
      el.dataset.state = 'dragging'
      el.style.setProperty('--x', `${-out}px`)
      el.style.setProperty('--y', '-24px')
      el.style.setProperty('--r', '-8deg')
      el.style.setProperty('--ry', '38deg')
      busy.current = true
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          busy.current = false
          layout()
        })
      )
    }
    if (focusTopAfterMove.current) {
      focusTopAfterMove.current = false
      cardRefs.current[order[0]]?.focus()
    }
  }, [layout, order])

  useEffect(() => {
    window.addEventListener('resize', layout)
    return () => window.removeEventListener('resize', layout)
  }, [layout])

  // The hover moment, for everyone, every time the deck arrives in view: it
  // fans out with the top card's brand glow (the same look as hovering it),
  // holds, and folds back. Phones have no hover, and most desktop visitors
  // never hover it, so this is how they learn it's a stack. It re-arms once
  // the deck has fully left the screen.
  const [greeting, setGreeting] = useState(false)

  // The whole projects section is the hover zone, not just the cards: a mouse
  // anywhere in the section fans the deck out, leaving the section folds it.
  // A tap anywhere in the section (touch) plays the arrival moment again.
  useEffect(() => {
    const section = deckRef.current?.closest('section')
    if (!section) return
    let touchFold: number | undefined
    const enter = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      setFanned(true)
      setNudging(false) // they've found it — the hint's job is done
    }
    const leave = (e: globalThis.PointerEvent) => {
      if (e.pointerType === 'mouse' && !drag.current) setFanned(false)
    }
    const tap = (e: globalThis.PointerEvent) => {
      if (e.pointerType === 'mouse' || reducedMotion() || !canHover()) return
      // The deck and its Back/Flip/Next buttons handle their own taps. Treating a
      // button press as "tap the section" fanned the deck out mid-move on phones.
      if ((e.target as HTMLElement).closest('.deck-stage')) return
      setFanned(true)
      setGreeting(true)
      window.clearTimeout(touchFold)
      touchFold = window.setTimeout(() => {
        setGreeting(false)
        setFanned(false)
      }, FAN_ON_ARRIVAL_MS)
    }
    section.addEventListener('pointerenter', enter)
    section.addEventListener('pointerleave', leave)
    section.addEventListener('pointerdown', tap)
    return () => {
      section.removeEventListener('pointerenter', enter)
      section.removeEventListener('pointerleave', leave)
      section.removeEventListener('pointerdown', tap)
      window.clearTimeout(touchFold)
    }
  }, [])
  useEffect(() => {
    const deck = deckRef.current
    if (!deck || reducedMotion() || !canHover()) return
    let fold: number | undefined
    let armed = true
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (!entry.isIntersecting) {
          armed = true
          return
        }
        if (!armed || entry.intersectionRatio < 0.3) return
        armed = false
        setFanned(true)
        setGreeting(true)
        window.clearTimeout(fold)
        fold = window.setTimeout(() => {
          setGreeting(false)
          // Touch screens leave :hover stuck on whatever was last tapped, which kept the
          // stack fanned for good after a tap on a card. Only a real mouse keeps it open.
          const mouseOver = window.matchMedia('(hover: hover)').matches && deck.matches(':hover')
          if (!mouseOver) setFanned(false)
        }, FAN_ON_ARRIVAL_MS)
      },
      { threshold: [0, 0.3] }
    )
    io.observe(deck)
    return () => {
      io.disconnect()
      window.clearTimeout(fold)
    }
  }, [])

  // Slide `el` out beside the stack, then run `reorder` once it's clear.
  function tuck(el: HTMLDivElement | null | undefined, dir: 1 | -1, reorder: () => void) {
    setNudging(false)
    if (busy.current) return
    if (!el || reducedMotion()) return reorder()
    busy.current = true
    const out = Math.min(el.offsetWidth * 0.82, (deckRef.current?.clientWidth ?? 400) * 0.5)
    el.dataset.state = 'tucking'
    el.style.setProperty('--x', `${dir * out}px`)
    el.style.setProperty('--y', '-24px')
    el.style.setProperty('--r', `${dir * 8}deg`)
    el.style.setProperty('--ry', `${dir * -38}deg`)
    window.setTimeout(() => {
      busy.current = false
      reorder()
    }, TUCK_MS)
  }

  // Top card out to the side, then under the stack.
  function next(dir: 1 | -1 = 1) {
    tuck(cardRefs.current[order[0]], dir, () => {
      setFlipped(false)
      setOrder((o) => [...o.slice(1), o[0]])
    })
  }

  // The bottom card comes in from the side, on top of the stack.
  function prev() {
    setNudging(false)
    if (busy.current) return
    const el = cardRefs.current[order[n - 1]]
    if (el && !reducedMotion()) entering.current = el
    setFlipped(false)
    setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)])
  }

  function flip() {
    setNudging(false)
    setOpened((o) => (o.includes(order[0]) ? o : [...o, order[0]]))
    setFlipped((f) => !f)
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (busy.current || e.button !== 0 || (e.target as HTMLElement).closest('a, button')) return
    drag.current = { x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 }
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.dataset.state = 'dragging'
    setTilt(e.currentTarget)
    setNudging(false)
  }

  // Mouse hover on the top card: it leans toward the cursor, the layers inside
  // shift against each other, and a highlight follows where the light "hits".
  // Set on .deck-wob, so it composes with the stack pose and the flip.
  function setTilt(el: HTMLDivElement, e?: PointerEvent<HTMLDivElement>) {
    const wob = el.firstElementChild as HTMLElement | null
    if (!wob) return
    if (!e) {
      wob.style.setProperty('--tx', '0deg')
      wob.style.setProperty('--ty', '0deg')
      wob.style.setProperty('--px', '0')
      wob.style.setProperty('--py', '0')
      return
    }
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    wob.style.setProperty('--tx', `${(py - 0.5) * 14}deg`)
    wob.style.setProperty('--px', String(px - 0.5))
    wob.style.setProperty('--py', String(py - 0.5))
    wob.style.setProperty('--ty', `${(0.5 - px) * 18}deg`)
    wob.style.setProperty('--gx', `${px * 100}%`)
    wob.style.setProperty('--gy', `${py * 100}%`)
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) {
      if (e.pointerType === 'mouse' && !busy.current && !reducedMotion()) {
        setTilt(e.currentTarget, e)
      }
      return
    }
    d.dx = e.clientX - d.x0
    d.dy = e.clientY - d.y0
    const el = e.currentTarget
    el.style.setProperty('--x', `${d.dx}px`)
    el.style.setProperty('--y', `${d.dy * 0.6}px`)
    el.style.setProperty('--r', `${d.dx * 0.07}deg`)
  }

  function onPointerUp() {
    const d = drag.current
    if (!d) return
    drag.current = null
    if (Math.hypot(d.dx, d.dy) < TAP_PX) {
      flip()
      layout()
    } else if (Math.abs(d.dx) > THROW_PX) {
      next(d.dx > 0 ? 1 : -1)
    } else {
      layout()
    }
  }

  // Lost capture without a pointerup (OS gesture, alt-tab, the browser taking
  // over a scroll) — put the card back instead of leaving it mid-air.
  function onPointerCancel() {
    if (!drag.current) return
    drag.current = null
    layout()
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      flip()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      focusTopAfterMove.current = true
      next()
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      focusTopAfterMove.current = true
      prev()
    }
  }

  const top = cards[order[0]]

  return (
    // --active-brand drives the ambient light behind the stack; it's a
    // registered colour (globals.css) so it cross-fades between projects.
    <div className="deck-stage" style={{ '--active-brand': top.brandColor } as CSSProperties}>
      <div
        ref={deckRef}
        className="deck"
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        data-nudging={nudging || undefined}
        data-greeting={greeting || undefined}
      >
        {cards.map((card, i) => {
          const pos = order.indexOf(i)
          const isTop = pos === 0
          const [x, y, r, s, turn] = REST[Math.min(i, REST.length - 1)]
          return (
            <div
              key={card.slug}
              ref={(el) => {
                cardRefs.current[i] = el
              }}
              className="deck-card focus-visible:outline-ds-accent rounded-card focus-visible:outline-2 focus-visible:outline-offset-4"
              // Initial pose only (static, so React never re-applies it over
              // a drag) — gives the server render a real stack before JS.
              style={
                {
                  '--x': `${x}px`,
                  '--y': `${y}px`,
                  '--r': `${r}deg`,
                  '--s': s,
                  '--ry': `${turn}deg`,
                  '--brand': card.brandColor,
                  zIndex: n - i,
                } as CSSProperties
              }
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}: ${card.title}`}
              tabIndex={isTop ? 0 : -1}
              inert={!isTop}
              data-top={isTop || undefined}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerCancel}
              onLostPointerCapture={onPointerCancel}
              onPointerLeave={(e) => setTilt(e.currentTarget)}
              onKeyDown={onKeyDown}
            >
              <div className="deck-wob">
                <div className="deck-inner" data-flipped={(isTop && flipped) || undefined}>
                  <div className="deck-face" inert={isTop && flipped}>
                    {card.front}
                  </div>
                  <div className="deck-face deck-back" inert={!(isTop && flipped)}>
                    {opened.includes(i) && card.back}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button variant="ghost" size="sm" onClick={prev}>
          <span aria-hidden="true">←</span> Back
        </Button>
        <p className="text-ds-muted min-w-16 text-center font-mono text-sm" aria-live="polite">
          <span className="sr-only">{top.title}, </span>
          {pad(order[0] + 1)} / {pad(n)}
        </p>
        <Button variant="outline" size="sm" onClick={flip}>
          {flipped ? 'Front' : 'Flip'}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => next()}>
          Next <span aria-hidden="true">→</span>
        </Button>
      </div>
    </div>
  )
}
