'use client'

import { useEffect, useRef, useState } from 'react'
import { CopyCommand } from './CopyCommand'
import { ExtensionTile } from './ExtensionTile'
import { InstallActions } from './InstallActions'
import { mountScene } from './scenePlayer'
import { extensions } from '@/content/metadata/extensions'
import { cn } from '@/lib/utils/cn'
import type { Extension } from '@/types/extension'
import './scenePlayer.css'

function Scene({ ext }: { ext: Extension }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => mountScene(host.current!, ext), [ext])
  return (
    <div className="sfz">
      <div ref={host} className="player" />
    </div>
  )
}

/** Pick a job on the left, watch the extension that does it on the right. */
export function ExtensionDesk() {
  const [active, setActive] = useState(0)
  const ext = extensions[active]

  // The hero map links to #watch-<slug>.
  useEffect(() => {
    function fromHash() {
      const i = extensions.findIndex((e) => `#watch-${e.slug}` === window.location.hash)
      if (i >= 0) setActive(i)
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [])

  function pick(i: number) {
    setActive(i)
    // Drop a stale #watch-… so the same hero node works a second time.
    if (window.location.hash) history.replaceState(null, '', window.location.pathname)
  }

  return (
    <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
      <ul aria-label="Choose what you want to do" className="border-ds-border border-t">
        {extensions.map((e, i) => (
          <li key={e.slug} className="border-ds-border border-b">
            <button
              type="button"
              onClick={() => pick(i)}
              aria-pressed={i === active}
              style={i === active ? { boxShadow: `inset 4px 0 ${e.accent}` } : undefined}
              className={cn(
                'hover:bg-ds-surface2 flex w-full cursor-pointer items-center gap-3 px-3 py-4 text-left transition-colors',
                i === active && 'bg-ds-surface2'
              )}
            >
              <ExtensionTile ext={e} size={40} />
              <span className="min-w-0 flex-1">
                <span className="text-ds-text block text-lg font-semibold">{e.job}</span>
                <span className="text-ds-muted flex flex-wrap items-center gap-2 text-sm">
                  {e.name}
                  {e.windowsOnly && (
                    <span className="border-ds-warning/50 bg-ds-bg text-ds-warning rounded border px-1.5 font-mono text-[11px]">
                      Windows
                    </span>
                  )}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="min-w-0">
        <Scene ext={ext} />
        <div className="border-ds-border mt-6 border-t pt-6">
          <h3 className="text-ds-text text-2xl font-bold tracking-tight">Stackfizz {ext.name}</h3>
          <p className="text-ds-muted mt-1">{ext.tagline}</p>
          <p className="text-ds-muted mt-1 font-mono text-xs [overflow-wrap:anywhere]">
            v{ext.version} · {ext.itemName}
          </p>
          {ext.limits?.map((l) => (
            <p key={l} className="text-ds-warning mt-2 text-sm">
              {l}
            </p>
          ))}
          <div className="mt-5">
            <InstallActions ext={ext} pageLink />
          </div>
          <div className="mt-3 max-w-xl">
            <CopyCommand ext={ext} />
          </div>
        </div>
      </div>
    </div>
  )
}
