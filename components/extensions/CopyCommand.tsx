'use client'

import { useEffect, useState } from 'react'
import { copyText } from '@/lib/utils/clipboard'
import { installCommand, type Extension } from '@/types/extension'

/** The `ext install …` line with a copy button, for people who live in Ctrl+P. */
export function CopyCommand({
  ext,
  onCopied,
}: {
  ext: Pick<Extension, 'itemName'>
  onCopied?: () => void
}) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  const cmd = installCommand(ext)
  useEffect(() => {
    if (state === 'idle') return
    const t = setTimeout(() => setState('idle'), 1800)
    return () => clearTimeout(t)
  }, [state])
  return (
    <div className="border-ds-border bg-ds-bg flex items-center justify-between gap-3 rounded-lg border py-1.5 pr-1.5 pl-3 font-mono text-[13px]">
      <code className="text-ds-text min-w-0 break-all">
        <span className="text-ds-muted select-none">Ctrl+P&nbsp;</span>
        {cmd}
      </code>
      <button
        type="button"
        onClick={async () => {
          const ok = await copyText(cmd)
          setState(ok ? 'ok' : 'fail')
          if (ok) onCopied?.()
        }}
        className="border-ds-border2 text-ds-accent-strong hover:border-ds-accent shrink-0 rounded-md border px-2.5 py-1 font-sans text-xs font-semibold"
        aria-live="polite"
      >
        {state === 'ok' ? 'Copied ✓' : state === 'fail' ? 'Copy failed' : 'Copy'}
      </button>
    </div>
  )
}
