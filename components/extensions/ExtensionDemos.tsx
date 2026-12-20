'use client'

import { useId, useMemo, useState } from 'react'
import { cn } from '@/lib/utils/cn'
import type { ExtensionDemo } from '@/types/extension'
import './ExtensionStudio.css'

// Each demo is a small, honest illustration of what the listing says the
// extension does. They are labelled "Illustrative" in the UI: the colours,
// the QR pattern and the sample files are stand-ins, not the extension's own.

const slugify = (s: string, sep: '-' | '_') =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, sep)
    .replace(new RegExp(`^${sep}+|${sep}+$`, 'g'), '')

function Frame({
  label,
  hint,
  children,
}: {
  label: string
  hint: string
  children: React.ReactNode
}) {
  return (
    <div className="border-ds-border bg-ds-bg overflow-hidden rounded-xl border">
      <div className="border-ds-border bg-ds-surface2 flex items-center justify-between gap-3 border-b px-4 py-2">
        <span className="text-ds-text font-mono text-xs font-semibold tracking-wide uppercase">
          {label}
        </span>
        <span className="text-ds-muted font-mono text-[13px]">Illustrative · {hint}</span>
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </div>
  )
}

function Seg<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T
  onChange: (v: T) => void
  options: { v: T; label: string }[]
  label: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="border-ds-border bg-ds-surface inline-flex flex-wrap gap-1 rounded-lg border p-1"
    >
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className={cn(
            'rounded-md px-3 py-1.5 text-sm font-semibold transition-colors',
            value === o.v ? 'bg-ds-cta text-white' : 'text-ds-muted hover:text-ds-text'
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* ── Minify & Format ─────────────────────────────────────────── */
const CSS_SRC = `.card {
  display: grid;
  gap: 12px;
  padding: 16px 24px;
  background: #0b0f19;
  /* hero card */
  border-radius: 12px;
}`
const minifyCss = (s: string) =>
  s
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};:,])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim()

function FormatDemo() {
  const [mode, setMode] = useState<'format' | 'minify'>('format')
  const out = mode === 'format' ? CSS_SRC : minifyCss(CSS_SRC)
  return (
    <Frame label="styles.css" hint="same file, one click">
      <Seg
        label="Action"
        value={mode}
        onChange={setMode}
        options={[
          { v: 'format', label: 'Format' },
          { v: 'minify', label: 'Minify' },
        ]}
      />
      <pre
        key={mode}
        className="ext-swap text-ds-text mt-4 min-h-[190px] overflow-x-auto font-mono text-[13px] leading-6 break-all whitespace-pre-wrap"
      >
        {out}
      </pre>
      <p className="text-ds-muted mt-3 font-mono text-xs">
        {CSS_SRC.length} → {out.length} characters
      </p>
    </Frame>
  )
}

/* ── Theme ───────────────────────────────────────────────────── */
const FAMILIES = {
  neon: {
    night: ['#0a0a12', '#e6f1ff', '#00ffd5', '#ff4fd8'],
    day: ['#f4fffd', '#102a2a', '#007a66', '#b0147f'],
  },
  clean: {
    night: ['#14181f', '#d7dde8', '#7aa2f7', '#9ece6a'],
    day: ['#ffffff', '#1f2937', '#2563eb', '#15803d'],
  },
  pastel: {
    night: ['#241f2e', '#efe6f7', '#f4a6d7', '#9be3c8'],
    day: ['#fdf2f8', '#4a2142', '#be185d', '#0f766e'],
  },
  contrast: {
    night: ['#000000', '#ffffff', '#ffd600', '#00e5ff'],
    day: ['#ffffff', '#000000', '#0000d6', '#8a0000'],
  },
} as const
type Family = keyof typeof FAMILIES

function ThemeDemo() {
  const [family, setFamily] = useState<Family>('neon')
  const [mode, setMode] = useState<'night' | 'day'>('night')
  const [custom, setCustom] = useState<string | null>(null)
  const id = useId()
  const [bg, fg, kw, str] = FAMILIES[family][mode]
  const keyword = custom ?? kw
  return (
    <Frame label="theme preview" hint="not the real theme colours">
      <div className="flex flex-wrap items-center gap-3">
        <Seg
          label="Style"
          value={family}
          onChange={(v) => {
            setFamily(v)
            setCustom(null)
          }}
          options={[
            { v: 'neon', label: 'Neon' },
            { v: 'clean', label: 'Clean' },
            { v: 'pastel', label: 'Pastel' },
            { v: 'contrast', label: 'High contrast' },
          ]}
        />
        <Seg
          label="Mode"
          value={mode}
          onChange={setMode}
          options={[
            { v: 'night', label: 'Night' },
            { v: 'day', label: 'Day' },
          ]}
        />
        <label htmlFor={id} className="text-ds-muted flex items-center gap-2 text-sm">
          Keyword colour
          <input
            id={id}
            type="color"
            value={keyword}
            onChange={(e) => setCustom(e.target.value)}
            className="border-ds-border2 h-8 w-10 cursor-pointer rounded border bg-transparent"
          />
        </label>
      </div>
      <pre
        className="mt-4 min-h-[190px] overflow-x-auto rounded-lg border border-black/10 p-4 font-mono text-[13px] leading-6 transition-colors duration-300"
        style={{ background: bg, color: fg }}
      >
        <span style={{ color: keyword }}>const</span> theme = {'{'}
        {'\n'} name:{' '}
        <span style={{ color: str }}>
          &quot;{family}-{mode}&quot;
        </span>
        ,{'\n'} readable: <span style={{ color: keyword }}>true</span>,{'\n'}
        {'}'}
        {'\n\n'}
        <span style={{ color: keyword }}>function</span> paint(color) {'{'}
        {'\n'} <span style={{ color: keyword }}>return</span> color
        {'\n'}
        {'}'}
      </pre>
    </Frame>
  )
}

/* ── PHP Server ──────────────────────────────────────────────── */
function PhpDemo() {
  const [folder, setFolder] = useState('my-shop')
  const [saves, setSaves] = useState(0)
  const id = useId()
  const host = slugify(folder, '-') || 'your-folder'
  return (
    <Frame label="php server" hint="one folder, one address">
      <label htmlFor={id} className="text-ds-muted text-sm">
        Project folder
      </label>
      <input
        id={id}
        value={folder}
        onChange={(e) => setFolder(e.target.value)}
        spellCheck={false}
        className="border-ds-border2 bg-ds-surface text-ds-text focus-visible:border-ds-accent mt-1 w-full rounded-lg border px-3 py-2 font-mono text-sm outline-none"
      />
      <div className="border-ds-border bg-ds-surface mt-4 rounded-lg border p-4">
        <div className="flex items-center gap-2 font-mono text-sm">
          <span
            className="bg-ds-success inline-block h-2 w-2 shrink-0 rounded-full"
            aria-hidden="true"
          />
          <span className="text-ds-text break-all">http://{host}.localhost</span>
        </div>
        <p className="text-ds-muted mt-2 text-xs">
          PHP, the web server and Composer run inside the editor.
        </p>
        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSaves((n) => n + 1)}
            className="border-ds-border2 text-ds-text hover:border-ds-accent rounded-lg border px-3 py-1.5 text-sm font-semibold"
          >
            Save index.php
          </button>
          <span
            key={saves}
            className={cn('font-mono text-xs', saves ? 'ext-pop text-ds-success' : 'text-ds-muted')}
          >
            {saves ? `↻ reloaded (${saves})` : 'live reload on save'}
          </span>
        </div>
      </div>
    </Frame>
  )
}

/* ── Live Server & Phone Preview ─────────────────────────────── */
function qrCells(seed: string) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const cells: boolean[] = []
  for (let i = 0; i < 169; i++) {
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    cells.push(((h >>> 7) & 3) !== 0)
  }
  return cells
}
function LiveDemo() {
  const [via, setVia] = useState<'wifi' | 'anywhere'>('wifi')
  const [saves, setSaves] = useState(0)
  const cells = useMemo(() => qrCells(via), [via])
  const finder = (r: number, c: number) => (r < 4 && c < 4) || (r < 4 && c > 8) || (r > 8 && c < 4)
  return (
    <Frame label="phone preview" hint="the QR pattern is a stand-in">
      <Seg
        label="Connection"
        value={via}
        onChange={setVia}
        options={[
          { v: 'wifi', label: 'Same Wi-Fi · QR' },
          { v: 'anywhere', label: 'Anywhere · private link' },
        ]}
      />
      <div className="mt-4 grid items-center gap-5 sm:grid-cols-[auto_1fr]">
        <div
          key={saves}
          className={cn(
            'border-ds-border2 bg-ds-surface mx-auto h-[190px] w-[104px] rounded-[18px] border-4 p-2 text-[13px] leading-snug',
            saves && 'ext-reload'
          )}
          aria-label="Phone preview"
        >
          <div className="bg-ds-accent/20 mb-2 h-3 w-2/3 rounded" />
          <div className="bg-ds-border2 mb-1 h-2 rounded" />
          <div className="bg-ds-border2 mb-1 h-2 w-5/6 rounded" />
          <div className="bg-ds-border2 h-2 w-3/4 rounded" />
          <div className="bg-ds-cta mt-4 h-5 rounded" />
        </div>
        <div>
          {via === 'wifi' ? (
            <div
              className="ext-swap mx-auto grid w-[130px] grid-cols-[repeat(13,1fr)] gap-px bg-white p-2 sm:mx-0"
              aria-hidden="true"
            >
              {cells.map((on, i) => {
                const r = Math.floor(i / 13)
                const c = i % 13
                return (
                  <span
                    key={i}
                    className="aspect-square"
                    style={{ background: finder(r, c) || on ? '#0b0f19' : '#fff' }}
                  />
                )
              })}
            </div>
          ) : (
            <div className="ext-swap border-ds-border bg-ds-surface rounded-lg border p-3 font-mono text-xs break-all">
              https://…<span className="text-ds-muted">.trycloudflare.com</span>
              <p className="text-ds-muted mt-2 font-sans text-xs">
                A private link through a free Cloudflare tunnel. No sign-in.
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={() => setSaves((n) => n + 1)}
            className="border-ds-border2 text-ds-text hover:border-ds-accent mt-4 rounded-lg border px-3 py-1.5 text-sm font-semibold"
          >
            Save file → phone reloads
          </button>
        </div>
      </div>
    </Frame>
  )
}

/* ── Databases ───────────────────────────────────────────────── */
function DatabaseDemo() {
  const [project, setProject] = useState('my-shop')
  const [file, setFile] = useState<'.env' | 'wp-config.php'>('.env')
  const [applied, setApplied] = useState(false)
  const id = useId()
  const name = slugify(project, '_') || 'project'
  const lines =
    file === '.env'
      ? [`DB_DATABASE=${name}`, `DB_USERNAME=${name}`]
      : [`define( 'DB_NAME', '${name}' );`, `define( 'DB_USER', '${name}' );`]
  return (
    <Frame label="local mysql" hint="you see the change first">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[180px] flex-1">
          <label htmlFor={id} className="text-ds-muted text-sm">
            Project
          </label>
          <input
            id={id}
            value={project}
            onChange={(e) => {
              setProject(e.target.value)
              setApplied(false)
            }}
            spellCheck={false}
            className="border-ds-border2 bg-ds-surface text-ds-text focus-visible:border-ds-accent mt-1 w-full rounded-lg border px-3 py-2 font-mono text-sm outline-none"
          />
        </div>
        <Seg
          label="Config file"
          value={file}
          onChange={(v) => {
            setFile(v)
            setApplied(false)
          }}
          options={[
            { v: '.env', label: '.env' },
            { v: 'wp-config.php', label: 'wp-config.php' },
          ]}
        />
      </div>
      <div className="border-ds-border bg-ds-surface mt-4 rounded-lg border font-mono text-[13px]">
        <div className="border-ds-border text-ds-muted flex items-center justify-between border-b px-3 py-1.5 text-xs">
          <span>{file}</span>
          <span>{applied ? 'applied' : 'proposed change'}</span>
        </div>
        {lines.map((l) => (
          <div
            key={l + applied}
            className={cn(
              'ext-swap px-3 py-1',
              applied ? 'text-ds-text' : 'bg-ds-success/10 text-ds-success'
            )}
          >
            {applied ? '  ' : '+ '}
            {l}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          disabled={applied}
          onClick={() => setApplied(true)}
          className="keycap bg-ds-cta hover:bg-ds-cta-hover rounded-lg px-4 py-2 text-sm font-semibold text-white [--edge:var(--color-ds-cta-edge)] disabled:opacity-60"
        >
          {applied ? '✓ Filled in' : 'Accept change'}
        </button>
        <span className="text-ds-muted text-xs">
          A database and a user are created for the project.
        </span>
      </div>
    </Frame>
  )
}

export function ExtensionDemoView({ demo }: { demo: ExtensionDemo }) {
  switch (demo) {
    case 'format':
      return <FormatDemo />
    case 'theme':
      return <ThemeDemo />
    case 'php':
      return <PhpDemo />
    case 'live':
      return <LiveDemo />
    case 'database':
      return <DatabaseDemo />
  }
}
