'use client'

import { Button } from '@/components/ui'
import { MAX_LINES, type Line } from '@/lib/lab/sceneArt'

const field = 'border-ds-border2 bg-ds-surface2 text-ds-text min-w-0 rounded-lg border text-sm'

/** Who says what, in order. The picture loops through these lines. */
export function ScriptEditor({
  lines,
  people,
  pace,
  changed,
  onLines,
  onPace,
  onFocusLine,
}: {
  lines: Line[]
  /** index of each person who can speak */
  people: number[]
  pace: number
  /** the visitor has edited the scene's own script */
  changed: boolean
  onLines: (lines: Line[] | null) => void
  onPace: (seconds: number) => void
  onFocusLine: (index: number) => void
}) {
  const put = (i: number, patch: Partial<Line>) =>
    onLines(lines.map((l, k) => (k === i ? { ...l, ...patch } : l)))

  return (
    <fieldset className="border-ds-border2 mt-3 flex min-w-0 flex-col gap-2 rounded-xl border p-3">
      <legend className="text-ds-muted px-1 text-xs font-bold">Script</legend>
      <p className="text-ds-muted text-xs">
        {lines.length
          ? 'Each line plays in turn. The speaker talks and gestures; the others listen.'
          : 'No one is speaking. Add a line to make this scene talk.'}
      </p>
      {lines.map((line, i) => (
        <div key={i} className="flex flex-wrap items-center gap-1.5">
          <select
            aria-label={`Speaker of line ${i + 1}`}
            value={line.p}
            onChange={(e) => put(i, { p: Number(e.target.value) })}
            className={`${field} max-w-full px-2 py-1.5`}
          >
            {people.map((n) => (
              <option key={n} value={n}>
                Person {n + 1}
              </option>
            ))}
          </select>
          <input
            aria-label={`Line ${i + 1}`}
            maxLength={60}
            value={line.say}
            onFocus={() => onFocusLine(i)}
            onChange={(e) => put(i, { say: e.target.value })}
            className={`${field} flex-1 basis-32 px-3 py-1.5`}
          />
          <button
            type="button"
            aria-label={`Remove line ${i + 1}`}
            onClick={() => onLines(lines.filter((_, k) => k !== i))}
            className="text-ds-muted hover:text-ds-text border-ds-border2 rounded-lg border px-2.5 py-1.5 text-sm"
          >
            ✕
          </button>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={lines.length >= MAX_LINES || !people.length}
          onClick={() =>
            onLines([...lines, { p: people[lines.length % people.length], say: 'New line' }])
          }
        >
          Add line
        </Button>
        {changed && (
          <Button type="button" variant="outline" size="sm" onClick={() => onLines(null)}>
            Reset script
          </Button>
        )}
        {lines.length > 0 && (
          <label className="text-ds-muted flex min-w-0 items-center gap-2 text-xs">
            Seconds per line
            <input
              type="range"
              min={1.5}
              max={6}
              step={0.1}
              value={pace}
              onChange={(e) => onPace(Number(e.target.value))}
              className="w-28 min-w-0"
            />
            <span className="tabular-nums">{pace.toFixed(1)}</span>
          </label>
        )}
      </div>
    </fieldset>
  )
}
