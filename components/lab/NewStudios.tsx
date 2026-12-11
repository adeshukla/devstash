'use client'

// The three tabs built on ArtStudio. Each only supplies its drawing and its own controls.

import { useState } from 'react'
import { Button } from '@/components/ui'
import {
  CHART_BLANK,
  CHART_KINDS,
  CHART_PRESETS,
  cleanChart,
  renderChart,
} from '@/lib/lab/chartArt'
import {
  FLOW_BLANK,
  FLOW_PRESETS,
  LAYOUTS,
  SHAPES,
  cleanFlow,
  parseSteps,
  renderFlow,
} from '@/lib/lab/flowArt'
import {
  DEVICES,
  FRAMES,
  MOCK_BLANK,
  MOCK_PRESETS,
  cleanMock,
  renderMock,
  type Shot,
} from '@/lib/lab/mockupArt'
import type { SceneTheme } from '@/lib/lab/sceneArt'
import { ArtStudio, Check, Choice, box, field, legend } from './ArtStudio'

interface Props {
  shared: Record<string, string> | null
  siteTheme: SceneTheme
}

export function ChartStudio(props: Props) {
  return (
    <ArtStudio
      {...props}
      id="charts"
      name="chart"
      blank={CHART_BLANK}
      presets={CHART_PRESETS}
      clean={cleanChart}
      render={renderChart}
      controls={(s, set) => (
        <fieldset className={box}>
          <legend className={legend}>Your numbers</legend>
          <Choice
            label="Chart type"
            value={s.kind}
            options={CHART_KINDS}
            onChange={(kind) => set({ kind: kind as typeof s.kind })}
          />
          <textarea
            aria-label="Chart data"
            rows={8}
            maxLength={600}
            value={s.data}
            onChange={(e) => set({ data: e.target.value })}
            className={`${field} font-mono`}
          />
          <p className="text-ds-muted text-xs">
            The starting numbers are samples. One per line: name, number. Up to 10 lines, and you
            can paste two columns from a sheet.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <input
              aria-label="Before each number"
              placeholder="Before, e.g. ₹"
              maxLength={4}
              value={s.prefix}
              onChange={(e) => set({ prefix: e.target.value })}
              className={field}
            />
            <input
              aria-label="After each number"
              placeholder="After, e.g. %"
              maxLength={8}
              value={s.suffix}
              onChange={(e) => set({ suffix: e.target.value })}
              className={field}
            />
          </div>
          <div className="flex flex-wrap gap-4">
            <Check label="Show numbers" checked={s.values} onChange={(values) => set({ values })} />
            <Check
              label="Highlight largest"
              checked={s.highlight}
              onChange={(highlight) => set({ highlight })}
            />
          </div>
        </fieldset>
      )}
    />
  )
}

export function FlowStudio(props: Props) {
  return (
    <ArtStudio
      {...props}
      id="diagrams"
      name="diagram"
      blank={FLOW_BLANK}
      presets={FLOW_PRESETS}
      clean={cleanFlow}
      render={renderFlow}
      controls={(s, set) => (
        <fieldset className={box}>
          <legend className={legend}>Your steps</legend>
          <Choice
            label="Layout"
            value={s.layout}
            options={LAYOUTS}
            onChange={(layout) => set({ layout: layout as typeof s.layout })}
          />
          <textarea
            aria-label="Steps"
            rows={8}
            maxLength={600}
            value={s.steps}
            onChange={(e) => set({ steps: e.target.value })}
            className={field}
          />
          <p className="text-ds-muted text-xs">
            One step per line, up to 8. Add detail after a | sign.
          </p>
          <Choice
            label="Box shape"
            value={s.shape}
            options={SHAPES}
            onChange={(shape) => set({ shape: shape as typeof s.shape })}
          />
          <Choice
            label="Highlight step"
            value={String(s.highlight)}
            options={Object.fromEntries([
              ['0', 'None'],
              ...parseSteps(s.steps).map((step, i) => [String(i + 1), `${i + 1}. ${step.title}`]),
            ])}
            onChange={(v) => set({ highlight: Number(v) })}
          />
          <Check
            label="Number the steps"
            checked={s.numbers}
            onChange={(numbers) => set({ numbers })}
          />
        </fieldset>
      )}
    />
  )
}

/** Shrink the visitor's picture in the browser, so the download stays a sensible size. */
async function readShot(file: File): Promise<Shot | null> {
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return null
  const image = await createImageBitmap(file).catch(() => null)
  if (!image) return null
  const k = Math.min(1, 1400 / image.width, 6000 / image.height)
  const canvas = Object.assign(document.createElement('canvas'), {
    width: Math.round(image.width * k),
    height: Math.round(image.height * k),
  })
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return { src: canvas.toDataURL('image/jpeg', 0.88), width: canvas.width, height: canvas.height }
}

export function MockupStudio(props: Props) {
  const [shot, setShot] = useState<Shot | null>(null)
  const [phoneShot, setPhoneShot] = useState<Shot | null>(null)
  const [problem, setProblem] = useState('')

  async function load(file: File | undefined, put: (shot: Shot) => void) {
    if (!file) return
    const next = await readShot(file)
    setProblem(next ? '' : 'That file could not be read. Use a PNG, JPG or WebP picture.')
    if (next) put(next)
  }
  const picker = (label: string, put: (shot: Shot) => void) => (
    <label className="text-ds-muted flex flex-col gap-1 text-xs">
      {label}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => load(e.target.files?.[0], put)}
        className={`${field} w-full file:mr-2 file:border-0 file:bg-transparent file:text-xs file:font-bold`}
      />
    </label>
  )

  return (
    <ArtStudio
      {...props}
      id="mockups"
      name="mockup"
      blank={MOCK_BLANK}
      presets={MOCK_PRESETS}
      clean={cleanMock}
      render={(s, t) => renderMock(s, t, shot, phoneShot)}
      onDrop={(file) => load(file, setShot)}
      controls={(s, set) => (
        <fieldset className={box}>
          <legend className={legend}>Your screenshot</legend>
          {picker('Screenshot (or drop it on the picture)', setShot)}
          {s.device === 'duo' && picker('Phone screenshot (optional)', setPhoneShot)}
          {problem && (
            <p role="alert" className="text-ds-error text-xs">
              {problem}
            </p>
          )}
          {(shot || phoneShot) && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setShot(null)
                setPhoneShot(null)
              }}
            >
              Remove screenshots
            </Button>
          )}
          <p className="text-ds-muted text-xs">
            Your picture stays on this device. Share links and sessions keep the settings only.
          </p>
          <Choice
            label="Device"
            value={s.device}
            options={DEVICES}
            onChange={(device) => set({ device: device as typeof s.device })}
          />
          <Choice
            label="Frame colour"
            value={s.frame}
            options={FRAMES}
            onChange={(frame) => set({ frame: frame as typeof s.frame })}
          />
          {(s.device === 'browser' || s.device === 'duo') && (
            <input
              aria-label="Address bar"
              maxLength={40}
              value={s.url}
              onChange={(e) => set({ url: e.target.value })}
              className={field}
            />
          )}
          <label className="text-ds-muted flex items-center gap-2 text-xs">
            Device size
            <input
              type="range"
              min={0.6}
              max={1.15}
              step={0.05}
              value={s.zoom}
              onChange={(e) => set({ zoom: Number(e.target.value) })}
              className="min-w-0 flex-1"
            />
          </label>
          <Check
            label="Scroll the page"
            checked={s.scroll}
            onChange={(scroll) => set({ scroll })}
          />
          {s.scroll && (
            <label className="text-ds-muted flex items-center gap-2 text-xs">
              Scroll time
              <input
                type="range"
                min={4}
                max={30}
                value={s.seconds}
                onChange={(e) => set({ seconds: Number(e.target.value) })}
                className="min-w-0 flex-1"
              />
              <span className="tabular-nums">{s.seconds}s</span>
            </label>
          )}
        </fieldset>
      )}
    />
  )
}
