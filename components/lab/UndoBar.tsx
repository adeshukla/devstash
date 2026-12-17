'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * "Deleted — Undo" notice for reversible deletes, instead of an "Are you sure?" step.
 * Announced politely (role="status"), reachable by keyboard, and it stays up for 10 s —
 * the timer pauses while the pointer or focus is on it, so it can always be acted on.
 */
export function UndoBar({
  message,
  onUndo,
  onDismiss,
}: {
  message: string
  onUndo: () => void
  onDismiss: () => void
}) {
  const [paused, setPaused] = useState(false)
  const dismiss = useRef(onDismiss)
  useEffect(() => {
    dismiss.current = onDismiss
  })

  // Restart the countdown for each new message; hold it while hovered or focused.
  useEffect(() => {
    if (paused) return
    const t = window.setTimeout(() => dismiss.current(), 10_000)
    return () => window.clearTimeout(t)
  }, [message, paused])

  return (
    <div
      role="status"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="border-ds-border2 bg-ds-surface2 text-ds-text motion-safe:animate-fade-in fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-4 rounded-xl border px-4 py-2.5 text-sm shadow-lg"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onUndo}
        className="text-ds-accent-strong inline-flex min-h-6 items-center font-medium underline-offset-4 hover:underline"
      >
        Undo
      </button>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="text-ds-muted hover:text-ds-text inline-flex h-6 w-6 items-center justify-center"
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  )
}
