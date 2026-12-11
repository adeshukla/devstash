'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui'
import { SceneContent } from '@/components/illustrations/CategoryIllustration'
import {
  COVERS,
  COVER_BLANK,
  COVER_COLORS,
  COVER_THEMES,
  cleanCover,
  coverFrame,
  coverValues,
  coverVars,
  type CoverColor,
  type CoverKey,
  type CoverState,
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
  const frame = coverFrame(state.size, state.title)
  const { w, h } = SIZES[state.size]
  const shown = group ?? COVERS[state.art][0]

  async function download(kind: 'svg' | 'png') {
    if (!art.current) return
    const svg = exportSvg(art.current, w, h, kind === 'svg' && state.motion)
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
            className={`border-ds-border overflow-hidden rounded-xl border ${state.motion ? '' : '[&_*]:[animation:none]!'}`}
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
              <SceneContent scene={state.art} />
              {state.title && (
                <text
                  x="200"
                  y={frame.y + frame.h - 18}
                  textAnchor="middle"
                  fontSize={frame.titleSize}
                  fontWeight="700"
                  className="fill-ds-text font-sans"
                >
                  {state.title}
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
                  onClick={() => set({ art: k })}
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
