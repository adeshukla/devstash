'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/icons/Icon'
import type { IconName } from '@/components/icons/Icon'
import './PipelineFlow.css'

// The same three steps as the real /lab/ai-content-pipeline tool (scaffold, copy-edit,
// frontmatter) and the same honesty rule: the draft keeps [TODO] markers where only the
// author's own experience belongs. Nothing here is a made-up metric.
const STAGES: {
  title: string
  sub: string
  icon: IconName
  packet?: string
  lines: string[]
}[] = [
  {
    title: 'Trigger',
    sub: 'A topic or a deploy',
    icon: 'automation',
    packet: 'payload',
    lines: [
      'event   deploy.succeeded  |  topic + keywords',
      'deploy  changed URLs go to IndexNow, the sitemap is re-submitted',
      'topic   handed to the pipeline as one payload',
    ],
  },
  {
    title: 'LLM pipeline',
    sub: 'Three passes',
    icon: 'ai',
    packet: 'draft',
    lines: [
      'pass 1  scaffold     outline and code skeleton, [TODO] where only experience fits',
      'pass 2  copy-edit    strips AI-tell phrases, leaves code alone',
      'pass 3  frontmatter  title, slug, description and tags as checked JSON',
    ],
  },
  {
    title: 'Output',
    sub: 'A draft, not a post',
    icon: 'check',
    lines: [
      'write   post.mdx saved with draft: true',
      'check   the content linter has to pass before it can ship',
      'human   [TODO] markers stay until the author fills them',
    ],
  },
]

// Phases of one run: 0 idle, 1 trigger fires, 2 payload travels, 3 pipeline works,
// 4 draft travels, 5 output done (and the resting state).
const STEPS = [
  [1, 0],
  [2, 500],
  [3, 1300],
  [4, 2500],
  [5, 3300],
] as const
const FINAL = 5

function stageState(i: number, phase: number): 'idle' | 'active' | 'done' {
  if (i === 0) return phase === 1 ? 'active' : phase > 1 ? 'done' : 'idle'
  if (i === 1) return phase === 3 ? 'active' : phase > 3 ? 'done' : 'idle'
  return phase >= FINAL ? 'done' : 'idle'
}

const selectedFor = (phase: number) => (phase <= 2 ? 0 : phase <= 4 ? 1 : 2)

export function PipelineFlow() {
  const root = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])
  const [phase, setPhase] = useState(FINAL)
  const [sel, setSel] = useState(2)

  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  const run = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase(FINAL)
      setSel(2)
      return
    }
    setPhase(0)
    setSel(0)
    for (const [p, ms] of STEPS) {
      timers.current.push(
        window.setTimeout(() => {
          setPhase(p)
          setSel(selectedFor(p))
        }, ms + 120)
      )
    }
  }, [])

  // Plays once when the card is on screen; after that the visitor drives it.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        run()
      },
      { threshold: 0.45 }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      stop()
    }
  }, [run])

  const pick = (i: number) => {
    stop()
    setPhase(FINAL)
    setSel(i)
  }

  return (
    <div ref={root} className="pf">
      <div className="pf-head">
        <p className="text-ds-muted font-mono text-[13px]">
          {phase === FINAL ? 'run complete · pick a stage' : 'running…'}
        </p>
        <button type="button" className="pf-replay" onClick={run}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          Replay
        </button>
      </div>

      <ol className="pf-track">
        {STAGES.map((s, i) => {
          const state = stageState(i, phase)
          return (
            <li key={s.title} className="contents">
              <button
                type="button"
                className="pf-node"
                data-state={state}
                data-last={i === STAGES.length - 1 || undefined}
                aria-pressed={sel === i}
                onClick={() => pick(i)}
              >
                <span className="pf-ico">
                  <Icon name={s.icon} className="h-5 w-5" />
                </span>
                <span className="pf-txt">
                  <span className="pf-no">0{i + 1}</span>
                  <b>{s.title}</b>
                  <small>{s.sub}</small>
                </span>
              </button>
              {s.packet && (
                <span className="pf-rail" aria-hidden="true" data-on={phase >= (i === 0 ? 2 : 4)}>
                  <i className="pf-fill" />
                  <i className="pf-dot" />
                  <em>{s.packet}</em>
                </span>
              )}
            </li>
          )
        })}
      </ol>

      <div className="pf-log" role="region" aria-live="polite" aria-label="What this stage does">
        {STAGES.map((s, i) => (
          <div key={s.title} className="pf-pane" data-on={sel === i} aria-hidden={sel !== i}>
            <p className="pf-cap">
              stage 0{i + 1} · {s.title.toLowerCase()}
            </p>
            {s.lines.map((l, n) => (
              <p key={l} className="pf-line" style={{ ['--n' as string]: n }}>
                <span aria-hidden="true">›</span> {l}
              </p>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
