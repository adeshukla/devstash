'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui'
import {
  ACTS,
  BLANK,
  COLOR_KEYS,
  HAIRS,
  MAX_PEOPLE,
  PART_KEYS,
  SCENES,
  SIZES,
  SKINS,
  THEMES,
  cast,
  cleanState,
  renderScene,
  sceneWords,
  scriptOf,
  spots,
  toValues,
  type Act,
  type ColorKey,
  type Parts,
  type PersonEdit,
  type SceneState,
  type SceneTheme,
  type SizeKey,
} from '@/lib/lab/sceneArt'
import { buildSearch } from '@/lib/lab/urlState'
import { ScriptEditor } from './ScriptEditor'
import { SessionsBar } from './SessionsBar'
import { ShareLinkButton } from './ShareLinkButton'
import { saveBlob } from './saveFile'
import { trackLab } from './track'

const PART_LABELS = {
  pose: 'Pose',
  face: 'Expression',
  hair: 'Hair',
  beard: 'Beard',
  glasses: 'Glasses',
} as const

const COLOR_LABELS: Record<ColorKey, string> = {
  bg: 'Background',
  panel: 'Boards',
  soft: 'Soft shapes',
  accent: 'Main',
  accent2: 'Highlight',
  text: 'Text and lines',
}

const GROUPS = [...new Set(Object.values(SCENES).map((s) => s.group))]
const nice = (s: string) => s.replace(/WB$/, '').replace(/([a-z])([A-Z])/g, '$1 $2')

const pill = (on: boolean) =>
  `rounded-lg border px-3 py-1.5 text-sm transition-colors ${
    on
      ? 'border-transparent bg-ds-cta text-white'
      : 'border-ds-border2 text-ds-text hover:border-ds-accent'
  }`
const field = 'border-ds-border2 bg-ds-surface2 text-ds-text w-full min-w-0 rounded-lg border'
const box = 'border-ds-border2 flex min-w-0 flex-col gap-3 rounded-xl border p-3'

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (n: number) => void
}) {
  return (
    <label className="text-ds-muted grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-2 text-xs">
      {label}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full min-w-0"
      />
    </label>
  )
}

function Swatch({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (hex: string) => void
}) {
  return (
    <label className="text-ds-muted flex items-center gap-2 text-xs">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border-ds-border2 h-8 w-9 shrink-0 cursor-pointer rounded border bg-transparent"
      />
      {label}
    </label>
  )
}

/** `shared` holds the values of a share link the page was opened with. */
export function SceneStudio({
  shared,
  siteTheme,
}: {
  shared: Record<string, string> | null
  siteTheme: SceneTheme
}) {
  const [parts, setParts] = useState<Parts | null>(null)
  const [state, setState] = useState<SceneState>(BLANK)
  const [selected, setSelected] = useState(0)
  const [paused, setPaused] = useState(false)
  const [replay, setReplay] = useState(0)
  // the script line shown in a still picture
  const [frame, setFrame] = useState(0)
  const drag = useRef<{ i: number; x: number; y: number; dx: number; dy: number; k: number }>(null)

  // The character art is large, so only this tool downloads it.
  useEffect(() => {
    import('@/lib/lab/sceneParts.json').then((m) => setParts(m.default as Parts))
  }, [])

  const values = toValues(state)
  // A shared link or a saved session can arrive before the art does, so keep the raw values.
  const [pending, setPending] = useState<Record<string, string> | null>(null)
  const apply = (get: (key: string) => string | null) => {
    setSelected(0)
    setPending(Object.fromEntries(Object.keys(values).map((k) => [k, get(k) ?? ''])))
  }
  const getShareUrl = () =>
    `${window.location.origin}${window.location.pathname}${buildSearch(values)}`
  // Runs after the saved draft is brought back, so an opened link wins over it.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot restore of a share link
    if (shared) setPending(shared)
  }, [shared])
  if (pending && parts) {
    setPending(null)
    setState(cleanState((k) => pending[k] || null, parts))
  }

  const scene = SCENES[state.scene]
  const people = parts ? cast(state, parts) : []
  const who = people[Math.min(selected, people.length - 1)]
  const colors = { ...THEMES[state.theme ?? siteTheme], ...state.colors }
  const set = (patch: Partial<SceneState>) => setState((s) => ({ ...s, ...patch }))
  const editAt = (at: number, patch: PersonEdit) =>
    setState((s) => {
      const edits = [...s.edits]
      for (let i = 0; i < at; i++) edits[i] ??= {}
      edits[at] = { ...edits[at], ...patch }
      return { ...s, edits }
    })
  const edit = (patch: PersonEdit) => editAt(selected, patch)
  const lines = scriptOf(state)
  const present = people.flatMap((p, i) => (p.hidden ? [] : [i]))
  const words = sceneWords(state.scene)
  const room = !scene.tiles && spots(state).length < MAX_PEOPLE

  function dragStart(e: React.PointerEvent<HTMLDivElement>) {
    const hit = (e.target as Element).closest('[data-person]')
    if (!hit) return
    const i = Number(hit.getAttribute('data-person'))
    setSelected(i)
    // a finger scrolls the page, so on touch the sliders move people instead
    const svg = e.currentTarget.querySelector('svg')
    if (e.pointerType === 'touch' || !svg) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const k = svg.viewBox.baseVal.width / svg.getBoundingClientRect().width
    drag.current = { i, x: e.clientX, y: e.clientY, dx: people[i].dx, dy: people[i].dy, k }
  }
  function dragMove(e: React.PointerEvent) {
    const d = drag.current
    if (!d) return
    editAt(d.i, {
      dx: Math.round(d.dx + (e.clientX - d.x) * d.k),
      dy: Math.round(d.dy + (e.clientY - d.y) * d.k),
    })
  }

  const open = (key: string) => {
    set({ scene: key, edits: [], title: null, added: 0, script: null, words: {} })
    setSelected(0)
    setFrame(0)
  }

  const still = () => renderScene({ ...state, motion: false }, parts!, siteTheme, false, frame)

  function downloadSvg() {
    saveBlob(
      new Blob([renderScene(state, parts!, siteTheme)], { type: 'image/svg+xml' }),
      `${state.scene}.svg`
    )
    trackLab('illustration-generator', 'download_svg')
  }

  function downloadPng() {
    const { w, h } = SIZES[state.size]
    const img = new Image()
    img.onload = () => {
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
      canvas.getContext('2d')?.drawImage(img, 0, 0, w, h)
      canvas.toBlob((blob) => blob && saveBlob(blob, `${state.scene}.png`), 'image/png')
    }
    // A data: URL, not blob: — the site's CSP does not allow blob: images.
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(still())}`
    trackLab('illustration-generator', 'download_png')
  }

  return (
    <div className="flex flex-col gap-4">
      <SessionsBar
        tool="scene-studio"
        label="illustration"
        data={values}
        blank={toValues(BLANK)}
        onApply={(d) => apply((k) => (typeof d[k] === 'string' ? (d[k] as string) : null))}
      />

      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-[13rem_minmax(0,1fr)_19rem]">
        <nav aria-label="Scenes" className="flex min-w-0 flex-col gap-3">
          <div role="group" aria-label="Scene group" className="flex flex-wrap gap-1.5">
            {GROUPS.map((group) => (
              <button
                key={group}
                type="button"
                aria-pressed={group === scene.group}
                onClick={() => open(Object.keys(SCENES).find((k) => SCENES[k].group === group)!)}
                className={`rounded-full border px-3 py-1 text-xs ${
                  group === scene.group
                    ? 'border-ds-accent text-ds-text font-bold'
                    : 'border-ds-border2 text-ds-muted hover:text-ds-text'
                }`}
              >
                {group}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 xl:flex-col">
            {Object.entries(SCENES)
              .filter(([, s]) => s.group === scene.group)
              .map(([key, s]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={key === state.scene}
                  onClick={() => open(key)}
                  className={`${pill(key === state.scene)} text-left`}
                >
                  {s.name}
                </button>
              ))}
          </div>
        </nav>

        <div className="order-first min-w-0 md:col-span-2 xl:order-none xl:col-span-1">
          {parts ? (
            <div
              key={replay}
              data-testid="scene"
              className={`border-ds-border overflow-hidden rounded-xl border select-none [&_svg]:block [&_svg]:h-auto [&_svg]:w-full ${paused ? '[&_*]:[animation-play-state:paused]!' : ''}`}
              onPointerDown={dragStart}
              onPointerMove={dragMove}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
              // Safe: every visitor value is checked or escaped in lib/lab/sceneArt
              dangerouslySetInnerHTML={{
                __html: renderScene(state, parts, siteTheme, true, frame),
              }}
            />
          ) : (
            <p
              role="status"
              className="border-ds-border text-ds-muted flex aspect-[8/5] items-center justify-center rounded-xl border text-sm"
            >
              Loading the characters…
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-2">
            {state.motion && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPaused(!paused)}
                >
                  {paused ? 'Play' : 'Pause'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPaused(false)
                    setReplay(replay + 1)
                  }}
                >
                  Restart
                </Button>
              </>
            )}
            <span className="text-ds-muted text-xs">Drag a person to move them.</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label htmlFor="headline" className="text-ds-text text-sm">
              Headline
            </label>
            <input
              id="headline"
              maxLength={42}
              value={state.title ?? scene.title}
              onChange={(e) => set({ title: e.target.value })}
              className={`${field} flex-1 basis-40 px-3 py-1.5 text-sm`}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => set({ shuffle: state.shuffle + 1, edits: [] })}
            >
              Shuffle people
            </Button>
            <Button type="button" size="sm" disabled={!parts} onClick={downloadSvg}>
              Download SVG
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!parts}
              onClick={downloadPng}
            >
              Download PNG
            </Button>
            <ShareLinkButton getUrl={getShareUrl} tool="illustration-generator" />
            <select
              aria-label="Download size"
              value={state.size}
              onChange={(e) => set({ size: e.target.value as SizeKey })}
              className="border-ds-border2 bg-ds-surface2 text-ds-text max-w-full min-w-0 rounded-lg border px-2 py-1.5 text-sm"
            >
              {Object.entries(SIZES).map(([key, s]) => (
                <option key={key} value={key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="text-ds-text mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <div role="group" aria-label="Picture theme" className="flex gap-1.5">
              {(['light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={(state.theme ?? siteTheme) === t}
                  onClick={() => set({ theme: t, colors: {} })}
                  className={pill((state.theme ?? siteTheme) === t)}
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
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={state.transparent}
                onChange={(e) => set({ transparent: e.target.checked })}
              />
              No background
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={state.props}
                onChange={(e) => set({ props: e.target.checked })}
              />
              Scene props
            </label>
          </div>

          <ScriptEditor
            lines={lines}
            people={present}
            pace={state.pace}
            changed={state.script !== null}
            onLines={(script) => set({ script })}
            onPace={(pace) => set({ pace })}
            onFocusLine={setFrame}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <fieldset className={box}>
            <legend className="text-ds-muted px-1 text-xs font-bold">Edit a person</legend>
            {who && parts && (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {present.map((i) => (
                    <button
                      key={i}
                      type="button"
                      aria-pressed={i === selected}
                      onClick={() => setSelected(i)}
                      className={pill(i === selected)}
                    >
                      Person {i + 1}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {room && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        set({ added: spots(state).length - scene.people.length + 1 })
                        setSelected(people.length)
                      }}
                    >
                      Add person
                    </Button>
                  )}
                  {present.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        edit({ hidden: true })
                        setSelected(present.find((i) => i !== selected)!)
                      }}
                    >
                      Remove
                    </Button>
                  )}
                  {present.length < people.length && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        set({ edits: state.edits.map((e) => ({ ...e, hidden: undefined })) })
                      }
                    >
                      Bring back
                    </Button>
                  )}
                </div>
                <label className="text-ds-muted grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-2 text-xs">
                  Movement
                  <select
                    aria-label="Movement"
                    value={who.act}
                    onChange={(e) => edit({ act: e.target.value as Act })}
                    className={`${field} px-2 py-1.5 text-sm`}
                  >
                    {Object.entries(ACTS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <Slider
                  label="Size"
                  value={who.size}
                  min={0.5}
                  max={1.6}
                  step={0.05}
                  onChange={(size) => edit({ size })}
                />
                <Slider
                  label="Left / right"
                  value={who.dx}
                  min={-900}
                  max={900}
                  step={5}
                  onChange={(dx) => edit({ dx })}
                />
                <Slider
                  label="Up / down"
                  value={who.dy}
                  min={-600}
                  max={600}
                  step={5}
                  onChange={(dy) => edit({ dy })}
                />
                {PART_KEYS.map((k) => (
                  <label
                    key={k}
                    className="text-ds-muted grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-2 text-xs"
                  >
                    {PART_LABELS[k]}
                    <select
                      aria-label={PART_LABELS[k]}
                      value={who[k]}
                      onChange={(e) => edit({ [k]: e.target.value })}
                      className={`${field} px-2 py-1.5 text-sm`}
                    >
                      {Object.keys(parts[k]).map((n) => (
                        <option key={n} value={n}>
                          {nice(n)}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
                {(
                  [
                    ['skin', 'Skin', SKINS],
                    ['hairColor', 'Hair colour', HAIRS],
                  ] as const
                ).map(([key, label, list]) => (
                  <div key={key} className="flex flex-wrap items-center gap-1.5">
                    <span className="text-ds-muted w-20 text-xs">{label}</span>
                    {list.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`${label} ${hex}`}
                        aria-pressed={who[key] === hex}
                        onClick={() => edit({ [key]: hex })}
                        style={{ background: hex }}
                        className={`border-ds-border2 h-6 w-6 rounded-full border ${who[key] === hex ? 'ring-ds-accent ring-2' : ''}`}
                      />
                    ))}
                    <input
                      type="color"
                      aria-label={`Custom ${label.toLowerCase()}`}
                      value={who[key]}
                      onChange={(e) => edit({ [key]: e.target.value })}
                      className="border-ds-border2 h-6 w-8 cursor-pointer rounded border bg-transparent"
                    />
                  </div>
                ))}
                <div className="flex flex-wrap gap-4">
                  <Swatch
                    label="Top"
                    value={who.top ?? colors[who.topRole]}
                    onChange={(top) => edit({ top })}
                  />
                  <Swatch
                    label="Trousers"
                    value={who.legs ?? colors.legs}
                    onChange={(legs) => edit({ legs })}
                  />
                </div>
                <label className="text-ds-text flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={who.flip}
                    onChange={(e) => edit({ flip: e.target.checked })}
                  />
                  Face the other way
                </label>
              </>
            )}
          </fieldset>

          {words.length > 0 && state.props && (
            <fieldset className={box}>
              <legend className="text-ds-muted px-1 text-xs font-bold">Words in the picture</legend>
              {words.map((word, i) => (
                <input
                  key={i}
                  aria-label={`Word ${i + 1}: ${word}`}
                  maxLength={30}
                  value={state.words[i] ?? word}
                  onChange={(e) => set({ words: { ...state.words, [i]: e.target.value } })}
                  className={`${field} px-3 py-1.5 text-sm`}
                />
              ))}
            </fieldset>
          )}

          <fieldset className={box}>
            <legend className="text-ds-muted px-1 text-xs font-bold">Scene colours</legend>
            <div className="grid grid-cols-2 gap-2">
              {COLOR_KEYS.map((k) => (
                <Swatch
                  key={k}
                  label={COLOR_LABELS[k]}
                  value={colors[k]}
                  onChange={(hex) => set({ colors: { ...state.colors, [k]: hex } })}
                />
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                set({
                  colors: {},
                  edits: state.edits.map((e) => ({ ...e, top: undefined, legs: undefined })),
                })
              }
            >
              Reset colours
            </Button>
          </fieldset>
        </div>
      </div>
    </div>
  )
}
