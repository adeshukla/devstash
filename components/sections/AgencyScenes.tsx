// The four animated scenes for the /agencies job explorer. Pure SVG, no state:
// AgencyJobs remounts a scene (new key) to replay it. Motion lives in
// AgencyScenes.css, where the unstyled look of each element is its finished
// state, so phones and reduced-motion visitors still get a complete picture.
// Illustrations only: no real client, score or result is shown (RULE 5).

import type { CSSProperties } from 'react'
import type { AgencyJobId } from '@/lib/utils/agencyJobs'
import './AgencyScenes.css'

const mono: CSSProperties = { fontFamily: 'var(--font-mono)' }
const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

function Lp() {
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
      <rect
        x="56"
        y="18"
        width="208"
        height="144"
        rx="10"
        className="fill-ds-surface stroke-ds-border2"
        strokeWidth="2"
      />
      <rect
        x="74"
        y="36"
        width="120"
        height="10"
        rx="5"
        className="as-left as-grow fill-ds-text/80"
        style={d(0)}
      />
      <rect
        x="74"
        y="54"
        width="150"
        height="6"
        rx="3"
        className="as-left as-grow fill-ds-muted/40"
        style={d(140)}
      />
      <rect
        x="74"
        y="66"
        width="128"
        height="6"
        rx="3"
        className="as-left as-grow fill-ds-muted/40"
        style={d(240)}
      />
      <g className="as-box as-press">
        <rect
          x="74"
          y="88"
          width="84"
          height="26"
          rx="7"
          className="as-left as-grow fill-ds-accent"
          style={d(380)}
        />
        <text
          x="116"
          y="105"
          textAnchor="middle"
          className="fill-ds-bg"
          fontSize="10"
          fontWeight="700"
          style={mono}
        >
          Get a quote
        </text>
      </g>
      <rect
        x="74"
        y="126"
        width="64"
        height="22"
        rx="5"
        className="as-left as-grow fill-ds-surface2 stroke-ds-border"
        style={d(520)}
      />
      <rect
        x="146"
        y="126"
        width="64"
        height="22"
        rx="5"
        className="as-left as-grow fill-ds-surface2 stroke-ds-border"
        style={d(620)}
      />
      <g className="as-box as-chip">
        <rect
          x="170"
          y="90"
          width="76"
          height="22"
          rx="11"
          className="fill-ds-success/15 stroke-ds-success"
        />
        <text
          x="208"
          y="105"
          textAnchor="middle"
          className="fill-ds-success"
          fontSize="10"
          fontWeight="700"
          style={mono}
        >
          ✓ tracked
        </text>
      </g>
      <g transform="translate(120 104)">
        <g className="as-cursor">
          <polygon
            points="0,0 0,15 4,11 7,18 9.5,17 6.5,10 11.5,10"
            className="fill-ds-text stroke-ds-bg"
            strokeWidth="1"
          />
        </g>
      </g>
    </svg>
  )
}

function Au() {
  const rows = [
    ['fill-ds-error', 130],
    ['fill-ds-warning', 110],
    ['fill-ds-success', 90],
  ] as const
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
      <rect
        x="60"
        y="16"
        width="200"
        height="148"
        rx="10"
        className="fill-ds-surface stroke-ds-border2"
        strokeWidth="2"
      />
      <rect
        x="78"
        y="32"
        width="90"
        height="9"
        rx="4.5"
        className="as-left as-grow fill-ds-text/80"
      />
      {rows.map(([c, w], i) => (
        <g key={c} className="as-rise" style={d(300 + i * 450)}>
          <circle
            cx="86"
            cy={64 + i * 26}
            r="6"
            className={`as-box as-pop ${c}`}
            style={d(500 + i * 450)}
          />
          <rect x="100" y={60 + i * 26} width={w} height="8" rx="4" className="fill-ds-muted/40" />
          <text x="238" y={68 + i * 26} className="fill-ds-muted" fontSize="9" style={mono}>
            #{i + 1}
          </text>
        </g>
      ))}
      <rect x="72" y="54" width="176" height="2.5" rx="1.25" className="as-scan fill-ds-accent" />
      <text x="78" y="148" className="fill-ds-muted" fontSize="10" style={mono}>
        ranked fix list
      </text>
    </svg>
  )
}

function Sf() {
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
      {(['LCP', 'INP', 'CLS'] as const).map((label, i) => {
        const cx = 64 + i * 96
        const r = 30
        const c = 2 * Math.PI * r
        return (
          <g key={label}>
            <g transform={`rotate(-90 ${cx} 82)`}>
              <circle
                cx={cx}
                cy="82"
                r={r}
                className="stroke-ds-border2"
                strokeWidth="7"
                fill="none"
              />
              <circle
                cx={cx}
                cy="82"
                r={r}
                className="as-box as-before stroke-ds-warning"
                strokeWidth="7"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${c * 0.42} ${c}`}
              />
              <circle
                cx={cx}
                cy="82"
                r={r}
                className="as-box as-after stroke-ds-success"
                strokeWidth="7"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${c * (0.8 - i * 0.04)} ${c}`}
              />
            </g>
            <text
              x={cx}
              y="86"
              textAnchor="middle"
              className="fill-ds-text"
              fontSize="11"
              fontWeight="700"
              style={mono}
            >
              {label}
            </text>
          </g>
        )
      })}
      <text
        x="160"
        y="150"
        textAnchor="middle"
        className="as-lbl-b fill-ds-warning"
        fontSize="10"
        style={mono}
      >
        before: needs work
      </text>
      <text
        x="160"
        y="150"
        textAnchor="middle"
        className="as-lbl-a fill-ds-muted"
        fontSize="10"
        style={mono}
      >
        goal: all three in the green
      </text>
    </svg>
  )
}

function Ut() {
  const rows = [
    'google / cpc / spring-sale',
    'Google / cpc / spring_sale',
    'google / cpc / spring sale',
  ]
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
      {rows.map((t, i) => {
        const y = 28 + i * 38
        const messy = i > 0
        return (
          <g key={t} className={messy ? `as-merge as-merge-${i}` : undefined}>
            <rect
              x="50"
              y={y}
              width="220"
              height="30"
              rx="8"
              className={
                i === 0 ? 'fill-ds-accent/15 stroke-ds-accent' : 'fill-ds-surface stroke-ds-border2'
              }
              strokeWidth="1.5"
            />
            <text x="64" y={y + 20} className="fill-ds-text" fontSize="10" style={mono}>
              {t}
            </text>
            {messy && (
              <rect
                x="62"
                y={y + 15}
                width="150"
                height="1.6"
                className="as-left as-strike fill-ds-error"
              />
            )}
          </g>
        )
      })}
      <rect
        x="47"
        y="25"
        width="226"
        height="36"
        rx="10"
        className="as-box as-ok stroke-ds-success fill-none"
        strokeWidth="1.5"
      />
      <text x="50" y="164" className="fill-ds-muted" fontSize="10" style={mono}>
        3 rows → 1 row
      </text>
    </svg>
  )
}

export function AgencyScene({ id }: { id: AgencyJobId }) {
  if (id === 'lp') return <Lp />
  if (id === 'au') return <Au />
  if (id === 'sf') return <Sf />
  return <Ut />
}
