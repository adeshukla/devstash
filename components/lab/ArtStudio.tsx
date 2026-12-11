'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui'
import { COLOR_KEYS, SIZES, THEMES, type ColorKey, type Colors } from '@/lib/lab/sceneArt'
import type { SceneTheme, SizeKey } from '@/lib/lab/sceneArt'
import type { BaseArt } from '@/lib/lab/artShared'
import { buildSearch } from '@/lib/lab/urlState'
import { SessionsBar } from './SessionsBar'
import { ShareLinkButton } from './ShareLinkButton'
import { svgToPng } from './exportSvg'
import { saveBlob } from './saveFile'
import { trackLab } from './track'

export const field =
  'border-ds-border2 bg-ds-surface2 text-ds-text min-w-0 max-w-full rounded-lg border px-3 py-1.5 text-sm'
export const box = 'border-ds-border2 flex min-w-0 flex-col gap-3 rounded-xl border p-3'
export const legend = 'text-ds-muted px-1 text-xs font-bold'
export const pill = (on: boolean) =>
  `rounded-lg border px-3 py-1.5 text-sm ${on ? 'bg-ds-cta border-transparent text-white' : 'border-ds-border2 text-ds-text hover:border-ds-accent'}`

const COLOR_LABELS: Record<ColorKey, string> = {
  bg: 'Background',
  panel: 'Panels',
  soft: 'Soft shapes',
  accent: 'Main',
  accent2: 'Highlight',
  text: 'Text and lines',
}

export function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: Record<string, string>
  onChange: (value: string) => void
}) {
  return (
    <label className="text-ds-muted flex flex-wrap items-center gap-2 text-xs">
      {label}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={field}
      >
        {Object.entries(options).map(([k, name]) => (
          <option key={k} value={k}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Check({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (on: boolean) => void
}) {
  return (
    <label className="text-ds-text flex items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}

/**
 * The frame around a picture made from a small state object: presets, preview, headline,
 * downloads, share link, saved sessions, theme and colours. The tab supplies its own controls.
 */
export function ArtStudio<S extends BaseArt>({
  id,
  name,
  blank,
  presets,
  clean,
  render,
  controls,
  shared,
  siteTheme,
  onDrop,
}: {
  id: string
  name: string
  blank: S
  presets: Record<string, Partial<S>>
  clean: (json: string | null) => S
  render: (state: S, colors: Colors) => string
  controls: (state: S, set: (patch: Partial<S>) => void) => ReactNode
  shared: Record<string, string> | null
  siteTheme: SceneTheme
  onDrop?: (file: File) => void
}) {
  const [state, setState] = useState<S>(blank)
  const [replay, setReplay] = useState(0)
  const set = (patch: Partial<S>) => setState((s) => ({ ...s, ...patch }))

  const values = (s: S) => ({
    tab: id,
    k: JSON.stringify(s) === JSON.stringify(blank) ? '' : JSON.stringify(s),
  })
  // Runs after the saved draft is brought back, so an opened link wins over it.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot restore of a share link
    if (shared?.k) setState(clean(shared.k))
  }, [shared, clean])

  const theme = state.theme ?? siteTheme
  const colors: Colors = { ...THEMES[theme], ...state.colors }
  const svg = render(state, colors)

  async function download(kind: 'svg' | 'png') {
    const { w, h } = SIZES[state.size]
    const blob =
      kind === 'svg'
        ? new Blob([svg], { type: 'image/svg+xml' })
        : await svgToPng(render({ ...state, motion: false }, colors), w, h)
    if (blob) await saveBlob(blob, `${id}.${kind}`)
    trackLab('illustration-generator', `download_${kind}`, id)
  }

  return (
    <div className="flex flex-col gap-4">
      <SessionsBar
        tool={`${id}-studio`}
        label={name}
        heading={`${name[0].toUpperCase()}${name.slice(1)} sessions`}
        data={values(state)}
        blank={values(blank)}
        onApply={(d) => setState(clean(typeof d.k === 'string' ? d.k : null))}
      />

      <div role="group" aria-label="Presets" className="flex flex-wrap gap-1.5">
        {Object.entries(presets).map(([preset, patch]) => (
          <button
            key={preset}
            type="button"
            onClick={() => {
              setState((s) => ({
                ...blank,
                theme: s.theme,
                colors: s.colors,
                size: s.size,
                ...patch,
              }))
              setReplay((n) => n + 1)
            }}
            className={pill(false)}
          >
            {preset}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <div className="min-w-0">
          <div
            key={replay}
            data-testid="art"
            className="border-ds-border overflow-hidden rounded-xl border [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
            onDragOver={(e) => onDrop && e.preventDefault()}
            onDrop={(e) => {
              if (!onDrop) return
              e.preventDefault()
              const file = e.dataTransfer.files[0]
              if (file) onDrop(file)
            }}
            // Safe: every visitor value is checked or escaped by the tab's clean and render
            dangerouslySetInnerHTML={{ __html: svg }}
          />
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <input
              aria-label="Headline"
              placeholder="Headline"
              maxLength={48}
              value={state.title}
              onChange={(e) => set({ title: e.target.value } as Partial<S>)}
              className={field}
            />
            <input
              aria-label="Second line"
              placeholder="Second line (optional)"
              maxLength={70}
              value={state.subtitle}
              onChange={(e) => set({ subtitle: e.target.value } as Partial<S>)}
              className={field}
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
                `${window.location.origin}${window.location.pathname}${buildSearch(values(state))}`
              }
              tool="illustration-generator"
            />
            <select
              aria-label="Download size"
              value={state.size}
              onChange={(e) => set({ size: e.target.value as SizeKey } as Partial<S>)}
              className={field}
            >
              {Object.entries(SIZES).map(([k, s]) => (
                <option key={k} value={k}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            <div role="group" aria-label="Picture theme" className="flex gap-1.5">
              {(['light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={theme === t}
                  onClick={() => set({ theme: t, colors: {} } as Partial<S>)}
                  className={pill(theme === t)}
                >
                  {t === 'light' ? 'Light' : 'Dark'}
                </button>
              ))}
            </div>
            <Check
              label="Animate"
              checked={state.motion}
              onChange={(motion) => set({ motion } as Partial<S>)}
            />
            {state.motion && (
              <>
                <Check
                  label="Repeat"
                  checked={state.loop}
                  onChange={(loop) => set({ loop } as Partial<S>)}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setReplay((n) => n + 1)}
                >
                  Restart
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          {controls(state, set)}
          <fieldset className={box}>
            <legend className={legend}>Colours</legend>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
              {COLOR_KEYS.map((k) => (
                <label key={k} className="text-ds-muted flex items-center gap-2 text-xs">
                  <input
                    type="color"
                    value={colors[k]}
                    onChange={(e) =>
                      set({ colors: { ...state.colors, [k]: e.target.value } } as Partial<S>)
                    }
                    className="border-ds-border2 h-8 w-9 shrink-0 cursor-pointer rounded border bg-transparent"
                  />
                  {COLOR_LABELS[k]}
                </label>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => set({ colors: {} } as Partial<S>)}
            >
              Reset colours
            </Button>
          </fieldset>
        </div>
      </div>
    </div>
  )
}
