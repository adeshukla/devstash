'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui'
import { SceneContent } from '@/components/illustrations/CategoryIllustration'
import {
  COVERS,
  COVER_BLANK,
  COVER_COLORS,
  COVER_THEMES,
  LAYOUT,
  PATTERNS,
  cleanCover,
  coverFrame,
  coverValues,
  coverVars,
  type CoverColor,
  type CoverKey,
  type CoverState,
  type Pattern,
} from '@/lib/lab/coverArt'
import { SIZES, type SceneTheme, type SizeKey } from '@/lib/lab/sceneArt'
import { buildSearch } from '@/lib/lab/urlState'
import { SessionsBar } from './SessionsBar'
import { ShareLinkButton } from './ShareLinkButton'
import { exportSvg, svgToPng } from './exportSvg'
import { saveBlob } from './saveFile'
import { trackLab } from './track'

const COLOR_LABELS: Record<CoverColor, string> = {
  bg: 'Background',
  panel: 'Panels',
  accent: 'Main',
  second: 'Second',
  good: 'Success',
  text: 'Text',
}
const GROUPS = [...new Set(Object.values(COVERS).map(([group]) => group))]
const field = 'border-ds-border2 bg-ds-surface2 text-ds-text rounded-lg border px-2 py-1.5 text-sm'

/** A background texture in the cover's own colours. */
function Texture({ pattern }: { pattern: Pattern }) {
  if (pattern === 'none') return null
  return (
    <pattern id="cover-texture" width="20" height="20" patternUnits="userSpaceOnUse">
      {pattern === 'dots' && <circle cx="10" cy="10" r="1.6" className="fill-ds-muted/40" />}
      {pattern === 'grid' && <path d="M20 0H0V20" className="stroke-ds-muted/25 fill-none" />}
      {pattern === 'stripes' && (
        <path d="M-5 25L25 -5" strokeWidth="6" className="stroke-ds-accent/10 fill-none" />
      )}
      {pattern === 'rings' && (
        <circle cx="10" cy="10" r="8" className="stroke-ds-purple/25 fill-none" />
      )}
    </pattern>
  )
}

export function CoverStudio({
  shared,
  siteTheme,
}: {
  shared: Record<string, string> | null
  siteTheme: SceneTheme
}) {
  const [state, setState] = useState<CoverState>(COVER_BLANK)
  const [group, setGroup] = useState<string | null>(null)
  const art = useRef<SVGSVGElement>(null)
  const drawing = useRef<SVGGElement | null>(null)
  const [labels, setLabels] = useState<string[]>([])
  const drag = useRef<{ x: number; y: number; ax: number; ay: number; k: number }>(null)

  // Runs when a drawing appears: note its own words before any of them are replaced.
  const found = useCallback(
    (node: SVGGElement | null) => {
      drawing.current = node
      if (!node) return
      const texts = [...node.querySelectorAll('text')].filter((t) => !t.children.length)
      for (const t of texts) t.dataset.word = t.textContent ?? ''
      setLabels(texts.map((t) => t.dataset.word!))
    },
    // a new drawing gets a new group, and this tells React to look at it again
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.art]
  )
  useLayoutEffect(() => {
    drawing.current?.querySelectorAll<SVGTextElement>('text[data-word]').forEach((t, i) => {
      const text = state.words[i] ?? t.dataset.word!
      if (t.textContent !== text) t.textContent = text
    })
    for (const a of art.current?.getAnimations({ subtree: true }) ?? [])
      a.playbackRate = state.speed
  })

  const apply = (get: (key: string) => string | null) => {
    setState(cleanCover(get))
    setGroup(null)
  }
  // Runs after the saved draft is brought back, so an opened link wins over it.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot restore of a share link
    if (shared) apply((k) => shared[k] || null)
  }, [shared])

  const set = (patch: Partial<CoverState>) => setState((s) => ({ ...s, ...patch }))
  const values = coverValues(state)
  const theme = state.theme ?? siteTheme
  const colors = { ...COVER_THEMES[theme], ...state.colors }
  const vars = coverVars(theme, colors) as React.CSSProperties
  const frame = coverFrame(state.size, state.title, state.subtitle, state.titleTop)
  const titleSize = frame.titleSize * state.titleScale
  const textTop = state.titleTop
    ? frame.y + titleSize + 10
    : frame.y + frame.h - (state.subtitle ? 40 : 18)
  const { w, h } = SIZES[state.size]
  const shown = group ?? COVERS[state.art][0]

  async function download(kind: 'svg' | 'png') {
    if (!art.current) return
    const svg = exportSvg(art.current, w, h, kind === 'svg' && state.motion, state.speed)
    const blob =
      kind === 'svg' ? new Blob([svg], { type: 'image/svg+xml' }) : await svgToPng(svg, w, h)
    if (blob) await saveBlob(blob, `${state.art}.${kind}`)
    trackLab('illustration-generator', `download_${kind}`, 'cover')
  }

  return (
    <div className="flex flex-col gap-4">
      <SessionsBar
        tool="cover-studio"
        label="cover"
        heading="Cover sessions"
        data={values}
        blank={coverValues(COVER_BLANK)}
        onApply={(d) => apply((k) => (typeof d[k] === 'string' && d[k] ? (d[k] as string) : null))}
      />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <div className="min-w-0">
          <div
            data-testid="cover"
            style={vars}
            onPointerDown={(e) => {
              if (e.pointerType === 'touch' || !art.current) return
              e.preventDefault()
              e.currentTarget.setPointerCapture(e.pointerId)
              const k = frame.w / art.current.getBoundingClientRect().width
              drag.current = { x: e.clientX, y: e.clientY, ax: state.x, ay: state.y, k }
            }}
            onPointerMove={(e) => {
              const d = drag.current
              if (d)
                set({
                  x: Math.round(d.ax + (e.clientX - d.x) * d.k),
                  y: Math.round(d.ay + (e.clientY - d.y) * d.k),
                })
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            className={`border-ds-border cursor-grab overflow-hidden rounded-xl border select-none ${state.motion ? '' : '[&_*]:[animation:none]!'}`}
          >
            <svg
              ref={art}
              viewBox={`${frame.x} ${frame.y} ${frame.w} ${frame.h}`}
              className="block h-auto w-full"
              role="img"
              aria-label={`${COVERS[state.art][1]} cover`}
            >
              <rect
                x={frame.x}
                y={frame.y}
                width={frame.w}
                height={frame.h}
                className="fill-ds-bg"
              />
              {state.pattern !== 'none' && (
                <>
                  <Texture pattern={state.pattern} />
                  <rect
                    x={frame.x}
                    y={frame.y}
                    width={frame.w}
                    height={frame.h}
                    fill="url(#cover-texture)"
                  />
                </>
              )}
              <g
                transform={`translate(${200 + state.x} ${112 + state.y}) scale(${state.scale}) translate(-200 -112)`}
              >
                <g key={state.art} ref={found}>
                  <SceneContent scene={state.art} />
                </g>
              </g>
              {state.title && (
                <text
                  x="200"
                  y={textTop}
                  textAnchor="middle"
                  fontSize={titleSize}
                  fontWeight="700"
                  className="fill-ds-text font-sans"
                >
                  {state.title}
                </text>
              )}
              {state.subtitle && (
                <text
                  x="200"
                  y={textTop + (state.title ? 22 : 0)}
                  textAnchor="middle"
                  fontSize={Math.min(13, (frame.w - 30) / (state.subtitle.length * 0.55))}
                  className="fill-ds-muted font-sans"
                >
                  {state.subtitle}
                </text>
              )}
            </svg>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label htmlFor="cover-headline" className="text-ds-text text-sm">
              Headline
            </label>
            <input
              id="cover-headline"
              maxLength={42}
              placeholder="Optional"
              value={state.title}
              onChange={(e) => set({ title: e.target.value })}
              className={`${field} min-w-0 flex-1 basis-40 px-3`}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" onClick={() => download('svg')}>
              Download SVG
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => download('png')}>
              Download PNG
            </Button>
            <ShareLinkButton
              getUrl={() =>
                `${window.location.origin}${window.location.pathname}${buildSearch(values)}`
              }
              tool="illustration-generator"
            />
            <select
              aria-label="Download size"
              value={state.size}
              onChange={(e) => set({ size: e.target.value as SizeKey })}
              className={`${field} max-w-full min-w-0`}
            >
              {Object.entries(SIZES).map(([key, s]) => (
                <option key={key} value={key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="text-ds-text mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <div role="group" aria-label="Cover theme" className="flex gap-1.5">
              {(['light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={theme === t}
                  onClick={() => set({ theme: t, colors: {} })}
                  className={`rounded-lg border px-3 py-1.5 ${theme === t ? 'bg-ds-cta border-transparent text-white' : 'border-ds-border2 hover:border-ds-accent'}`}
                >
                  {t === 'light' ? 'Light' : 'Dark'}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={state.motion}
                onChange={(e) => set({ motion: e.target.checked })}
              />
              Animate
            </label>
          </div>
          <fieldset className="border-ds-border2 mt-3 flex min-w-0 flex-col gap-3 rounded-xl border p-3">
            <legend className="text-ds-muted px-1 text-xs font-bold">Layout</legend>
            <p className="text-ds-muted text-xs">Drag the drawing to move it.</p>
            <input
              aria-label="Second line"
              maxLength={60}
              placeholder="Second line (optional)"
              value={state.subtitle}
              onChange={(e) => set({ subtitle: e.target.value })}
              className={`${field} px-3`}
            />
            <div className="grid gap-x-5 gap-y-2 sm:grid-cols-2">
              {(
                [
                  ['scale', 'Drawing size', 0.5, 1.6, 0.05],
                  ['titleScale', 'Headline size', 0.6, 1.8, 0.05],
                  ['x', 'Left / right', -200, 200, 2],
                  ['y', 'Up / down', -120, 120, 2],
                  ['speed', 'Animation speed', 0.25, 3, 0.25],
                ] as const
              ).map(([key, label, min, max, step]) => (
                <label
                  key={key}
                  className="text-ds-muted grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-2 text-xs"
                >
                  {label}
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={state[key]}
                    onChange={(e) => set({ [key]: Number(e.target.value) })}
                    className="w-full min-w-0"
                  />
                </label>
              ))}
            </div>
            <div className="text-ds-text flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <label className="flex min-w-0 items-center gap-2">
                Background
                <select
                  aria-label="Background pattern"
                  value={state.pattern}
                  onChange={(e) => set({ pattern: e.target.value as Pattern })}
                  className={`${field} max-w-full min-w-0`}
                >
                  {Object.entries(PATTERNS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={state.titleTop}
                  onChange={(e) => set({ titleTop: e.target.checked })}
                />
                Headline on top
              </label>
              <Button type="button" variant="outline" size="sm" onClick={() => set(LAYOUT)}>
                Reset layout
              </Button>
            </div>
          </fieldset>

          {labels.length > 0 && (
            <fieldset className="border-ds-border2 mt-3 min-w-0 rounded-xl border p-3">
              <legend className="text-ds-muted px-1 text-xs font-bold">Words in the drawing</legend>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2">
                {labels.map((label, i) => (
                  <input
                    key={`${state.art}-${i}`}
                    aria-label={`Word ${i + 1}: ${label}`}
                    maxLength={30}
                    value={state.words[i] ?? label}
                    onChange={(e) => set({ words: { ...state.words, [i]: e.target.value } })}
                    className={`${field} min-w-0`}
                  />
                ))}
              </div>
            </fieldset>
          )}

          <fieldset className="border-ds-border2 mt-3 rounded-xl border p-3">
            <legend className="text-ds-muted px-1 text-xs font-bold">Colours</legend>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {COVER_COLORS.map((k) => (
                <label key={k} className="text-ds-muted flex items-center gap-2 text-xs">
                  <input
                    type="color"
                    value={colors[k]}
                    onChange={(e) => set({ colors: { ...state.colors, [k]: e.target.value } })}
                    className="border-ds-border2 h-8 w-9 cursor-pointer rounded border bg-transparent"
                  />
                  {COLOR_LABELS[k]}
                </label>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => set({ colors: {} })}>
                Reset colours
              </Button>
            </div>
          </fieldset>
        </div>

        <div className="min-w-0">
          <div role="group" aria-label="Cover group" className="mb-3 flex flex-wrap gap-1.5">
            {GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={g === shown}
                onClick={() => setGroup(g)}
                className={`rounded-full border px-3 py-1 text-xs ${g === shown ? 'border-ds-accent text-ds-text font-bold' : 'border-ds-border2 text-ds-muted hover:text-ds-text'}`}
              >
                {g}
              </button>
            ))}
          </div>
          <div style={vars} className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-2">
            {(Object.keys(COVERS) as CoverKey[])
              .filter((k) => COVERS[k][0] === shown)
              .map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={k === state.art}
                  onClick={() => set({ art: k, words: {} })}
                  className={`bg-ds-bg overflow-hidden rounded-lg border-2 ${k === state.art ? 'border-ds-accent' : 'border-ds-border'}`}
                >
                  <svg viewBox="40 15 320 195" className="block h-auto w-full" aria-hidden="true">
                    <SceneContent scene={k} />
                  </svg>
                  <span className="text-ds-text block truncate px-1.5 py-1 text-[11px]">
                    {COVERS[k][1]}
                  </span>
                </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}
