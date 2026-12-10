'use client'

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { extensions } from '@/content/metadata/extensions'
import { cn } from '@/lib/utils/cn'
import type { Extension } from '@/types/extension'
import { ExtensionDemoView } from './ExtensionDemos'
import { ExtensionTile } from './ExtensionTile'
import { InstallActions } from './InstallActions'
import { CopyCommand } from './CopyCommand'
import './ExtensionStudio.css'

const match = (e: Extension, q: string) =>
  `${e.name} ${e.tagline} ${e.chips.join(' ')} ${e.itemName}`.toLowerCase().includes(q)

function Palette({ onClose, onPick }: { onClose: () => void; onPick: (slug: string) => void }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const ref = useRef<HTMLInputElement>(null)
  const listId = useId()
  const items = useMemo(() => extensions.filter((e) => match(e, q.trim().toLowerCase())), [q])
  const idx = Math.min(sel, Math.max(items.length - 1, 0))
  useEffect(() => ref.current?.focus(), [])

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') onClose()
    else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSel(Math.min(idx + 1, items.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSel(Math.max(idx - 1, 0))
    } else if (e.key === 'Enter' && items[idx]) onPick(items[idx].slug)
  }

  return (
    <div
      className="absolute inset-0 z-20 flex items-start justify-center bg-black/45 p-4 pt-[12%] backdrop-blur-[2px]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Go to extension"
        onKeyDown={onKey}
        className="ext-pop border-ds-border2 bg-ds-surface w-full max-w-md overflow-hidden rounded-xl border shadow-2xl"
      >
        <div className="border-ds-border flex items-center gap-2 border-b px-4 py-3">
          <span className="text-ds-accent-strong font-mono">&gt;</span>
          <input
            ref={ref}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setSel(0)
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-label="Search extensions"
            placeholder="Go to extension…"
            className="text-ds-text placeholder:text-ds-muted w-full bg-transparent font-mono text-sm outline-none"
          />
        </div>
        <ul id={listId} role="listbox" className="max-h-72 overflow-y-auto p-1.5">
          {items.map((e, i) => (
            <li
              key={e.slug}
              role="option"
              aria-selected={i === idx}
              onMouseEnter={() => setSel(i)}
              onClick={() => onPick(e.slug)}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2',
                i === idx && 'bg-ds-surface2'
              )}
            >
              <ExtensionTile ext={e} size={30} />
              <span className="text-ds-text text-sm">Stackfizz {e.name}</span>
              <span className="text-ds-muted ml-auto font-mono text-xs">v{e.version}</span>
            </li>
          ))}
          {items.length === 0 && (
            <li className="text-ds-muted px-3 py-3 text-sm">No extension matches.</li>
          )}
        </ul>
      </div>
    </div>
  )
}

function Detail({ ext, onCopied }: { ext: Extension; onCopied: () => void }) {
  return (
    <div key={ext.slug} className="ext-swap">
      <div className="flex flex-wrap items-center gap-5">
        <ExtensionTile ext={ext} size={76} />
        <div className="min-w-0 flex-1">
          <h2 className="text-ds-text text-2xl font-bold tracking-tight sm:text-3xl">
            Stackfizz {ext.name}
          </h2>
          <p className="text-ds-muted mt-1">{ext.tagline}</p>
          <p className="text-ds-muted mt-1 font-mono text-xs">
            devstash · v{ext.version} · {ext.itemName}
          </p>
        </div>
      </div>

      <div className="mt-6">
        <InstallActions ext={ext} pageLink />
      </div>
      <div className="mt-3 max-w-xl">
        <CopyCommand ext={ext} onCopied={onCopied} />
      </div>

      <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h3 className="text-ds-muted font-mono text-[11px] font-semibold tracking-[0.12em] uppercase">
            What it does
          </h3>
          <ul className="mt-3 flex flex-col gap-2.5">
            {ext.features.map((f) => (
              <li key={f} className="text-ds-text flex gap-2.5 text-sm leading-relaxed">
                <span className="text-ds-success mt-0.5 shrink-0" aria-hidden="true">
                  ✓
                </span>
                {f}
              </li>
            ))}
          </ul>
          {ext.limits?.map((l) => (
            <p
              key={l}
              className="border-ds-warning/40 bg-ds-warning/10 text-ds-text mt-4 rounded-lg border px-3 py-2 text-sm"
            >
              {l}
            </p>
          ))}
        </div>
        <div>
          <h3 className="text-ds-muted mb-3 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase">
            Try it
          </h3>
          <ExtensionDemoView demo={ext.demo} />
        </div>
      </div>
    </div>
  )
}

export function ExtensionStudio() {
  const [open, setOpen] = useState<string[]>([extensions[0].slug])
  const [active, setActive] = useState<string | null>(extensions[0].slug)
  const [query, setQuery] = useState('')
  const [palette, setPalette] = useState(false)
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const filterId = useId()
  const listRef = useRef<HTMLUListElement>(null)

  const q = query.trim().toLowerCase()
  const visible = extensions.filter((e) => match(e, q))
  const current = extensions.find((e) => e.slug === active) ?? null

  function openExt(slug: string) {
    setOpen((o) => (o.includes(slug) ? o : [...o, slug]))
    setActive(slug)
    setPalette(false)
  }
  function closeTab(slug: string) {
    const next = open.filter((s) => s !== slug)
    setOpen(next)
    if (active === slug) setActive(next[next.length - 1] ?? null)
  }
  function flashCopied() {
    setCopied(true)
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopied(false), 1800)
  }

  useEffect(() => {
    function onKey(e: globalThis.KeyboardEvent) {
      const t = e.target as HTMLElement | null
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        setPalette(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => () => clearTimeout(copyTimer.current), [])

  function onListKey(e: KeyboardEvent) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const btns = [...(listRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])]
    const i = btns.indexOf(document.activeElement as HTMLButtonElement)
    btns[Math.min(Math.max(i + (e.key === 'ArrowDown' ? 1 : -1), 0), btns.length - 1)]?.focus()
  }

  return (
    <div className="border-ds-border2 bg-ds-bg relative overflow-hidden rounded-2xl border shadow-[0_30px_80px_-40px_rgb(0_0_0/0.6)]">
      {/* title bar */}
      <div className="border-ds-border bg-ds-surface2 flex items-center gap-3 border-b px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="bg-ds-border2 h-3 w-3 rounded-full" />
          <i className="bg-ds-border2 h-3 w-3 rounded-full" />
          <i className="bg-ds-border2 h-3 w-3 rounded-full" />
        </span>
        <span className="text-ds-muted flex-1 truncate text-center font-mono text-xs">
          devstash — Extensions
        </span>
        <button
          type="button"
          onClick={() => setPalette(true)}
          className="border-ds-border2 text-ds-muted hover:border-ds-accent hover:text-ds-text hidden items-center gap-2 rounded-md border px-2.5 py-1 font-mono text-xs sm:inline-flex"
        >
          Go to extension
          <kbd className="border-ds-border2 rounded border px-1.5 text-[10px]">Ctrl K</kbd>
        </button>
      </div>

      <div className="grid min-h-[560px] lg:grid-cols-[56px_300px_minmax(0,1fr)]">
        {/* activity bar */}
        <div
          className="border-ds-border bg-ds-surface2 hidden flex-col items-center gap-3 border-r pt-3 lg:flex"
          aria-hidden="true"
        >
          <i className="bg-ds-border2 h-7 w-7 rounded-md opacity-60" />
          <i className="bg-ds-border2 h-7 w-7 rounded-md opacity-60" />
          <i className="bg-ds-accent before:bg-ds-accent relative h-7 w-7 rounded-md before:absolute before:top-0 before:-left-3.5 before:h-7 before:w-0.5" />
        </div>

        {/* sidebar */}
        <div className="border-ds-border bg-ds-surface border-b lg:border-r lg:border-b-0">
          <h2 className="text-ds-muted px-4 pt-3 pb-2 font-mono text-[11px] font-semibold tracking-[0.1em] uppercase">
            Extensions · devstash
          </h2>
          <div className="px-3 pb-2">
            <label htmlFor={filterId} className="sr-only">
              Filter extensions
            </label>
            <input
              id={filterId}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter: php, offline, qr…"
              className="border-ds-border2 bg-ds-bg text-ds-text placeholder:text-ds-muted focus-visible:border-ds-accent w-full rounded-md border px-2.5 py-1.5 font-mono text-xs outline-none"
            />
          </div>
          <ul
            ref={listRef}
            onKeyDown={onListKey}
            aria-label="Extensions"
            className="ext-scroll flex gap-1 overflow-x-auto px-2 pb-3 lg:flex-col lg:overflow-visible"
          >
            {visible.map((e) => (
              <li key={e.slug} className="shrink-0 lg:shrink">
                <button
                  type="button"
                  onClick={() => openExt(e.slug)}
                  aria-current={active === e.slug}
                  className={cn(
                    'ext-row flex shrink-0 items-center gap-3 rounded-lg px-2.5 py-2 text-left',
                    'w-[250px] lg:w-full',
                    active === e.slug
                      ? 'bg-ds-surface2 shadow-[inset_2px_0_var(--color-ds-accent)]'
                      : 'hover:bg-ds-surface2/60'
                  )}
                >
                  <ExtensionTile ext={e} size={38} />
                  <span className="min-w-0">
                    <span className="text-ds-text block truncate text-sm font-medium">
                      Stackfizz {e.name}
                    </span>
                    <span className="text-ds-muted block truncate text-xs">
                      {e.chips.slice(0, 2).join(' · ')}
                    </span>
                  </span>
                  <span className="ml-auto flex flex-col items-end gap-1">
                    <span className="text-ds-muted font-mono text-[11px]">{e.version}</span>
                    {e.windowsOnly && (
                      <span className="border-ds-warning/50 text-ds-warning rounded border px-1 font-mono text-[10px] leading-4">
                        Windows
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
            {visible.length === 0 && (
              <li className="text-ds-muted px-2.5 py-2 text-sm">Nothing matches “{query}”.</li>
            )}
          </ul>
        </div>

        {/* editor */}
        <div className="min-w-0">
          <div
            role="tablist"
            aria-label="Open extensions"
            className="border-ds-border bg-ds-surface ext-scroll flex overflow-x-auto border-b"
          >
            {open.map((slug) => {
              const e = extensions.find((x) => x.slug === slug)!
              const on = slug === active
              return (
                <div
                  key={slug}
                  className={cn(
                    'border-ds-border flex shrink-0 items-center border-r text-sm',
                    on
                      ? 'bg-ds-bg text-ds-text shadow-[inset_0_2px_var(--color-ds-accent)]'
                      : 'text-ds-muted'
                  )}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActive(slug)}
                    className="py-2.5 pr-1 pl-4 font-mono text-[13px]"
                  >
                    {e.name}
                  </button>
                  <button
                    type="button"
                    aria-label={`Close ${e.name}`}
                    onClick={() => closeTab(slug)}
                    className="hover:bg-ds-surface2 mr-2 rounded px-1.5 py-0.5 text-xs"
                  >
                    ×
                  </button>
                </div>
              )
            })}
          </div>
          <div role="tabpanel" className="p-5 sm:p-8">
            {current ? (
              <Detail ext={current} onCopied={flashCopied} />
            ) : (
              <div className="ext-swap text-ds-muted grid min-h-[360px] place-content-center gap-3 text-center">
                <p className="font-mono text-sm">
                  No extension open<span className="ext-caret text-ds-accent">▌</span>
                </p>
                <p className="text-sm">
                  Pick one from the list, or press{' '}
                  <kbd className="border-ds-border2 rounded border px-1.5 font-mono text-xs">/</kbd>{' '}
                  to search.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* status bar */}
      <div className="bg-ds-cta flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1 font-mono text-[11px] text-white">
        <span>⎇ main</span>
        <span>{extensions.length} extensions</span>
        {current && <span className="hidden sm:inline">{current.itemName}</span>}
        <span className="ml-auto" aria-live="polite">
          {copied && (
            <span className="ext-pop rounded bg-white/20 px-2 py-0.5">✓ command copied</span>
          )}
        </span>
      </div>

      {palette && <Palette onClose={() => setPalette(false)} onPick={openExt} />}
    </div>
  )
}
