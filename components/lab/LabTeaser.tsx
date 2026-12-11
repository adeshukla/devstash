import type { CSSProperties, ReactNode } from 'react'
import './LabTeaser.css'

// The home page's look into the Lab: four tools in turn, each as "what you give
// it, what you get". Server component, CSS only. Decorative (the card around it
// is the link, with its own words), so hidden from screen readers.

/** Appears `t` seconds into its tool's turn. */
const at = (t: number) => ({ '--t': `${t}s` }) as CSSProperties

const TOOLS: { tab: string; line: string; body: ReactNode }[] = [
  {
    tab: 'AI pipeline',
    line: 'Give it a topic. Get a draft that marks where your own facts go.',
    body: (
      <>
        <p className="lt-field">Topic: faster images on mobile</p>
        <ol className="lt-steps">
          {['Scaffold', 'Copy-edit', 'SEO fields'].map((s, i) => (
            <li key={s}>
              <span className="lt-in" style={at(0.5 + i * 0.6)}>
                ✓
              </span>
              {s}
            </li>
          ))}
        </ol>
        <p className="lt-code lt-in" style={at(2.4)}>
          [TODO: your own before and after]
        </p>
      </>
    ),
  },
  {
    tab: 'CSS and SVG',
    line: 'Drag a shape or edit an illustration. Take the code.',
    body: (
      <>
        <div className="lt-shapes">
          <span className="lt-blob" />
          <span className="lt-blob lt-ring" />
          <svg viewBox="0 0 90 60">
            <path pathLength={1} d="M4 46C20 6 34 6 46 30S70 52 86 12" />
          </svg>
        </div>
        <p className="lt-code lt-in" style={at(1.2)}>
          border-radius: 42% 58% 63% 37%;
        </p>
        <p className="lt-chip lt-in" style={at(2.2)}>
          ✓ Copied
        </p>
      </>
    ),
  },
  {
    tab: 'Meta tags',
    line: 'Type a title. See the search result before you publish.',
    body: (
      <>
        <p className="lt-field">
          <span className="lt-type">Shoes &amp; Socks | Spring Sale</span>
        </p>
        <div className="lt-serp lt-in" style={at(1.4)}>
          <small>shop.example › spring</small>
          <b>Shoes &amp; Socks | Spring Sale</b>
          <i />
          <i />
        </div>
        <p className="lt-chip lt-in" style={at(2.4)}>
          ✓ Title fits
        </p>
      </>
    ),
  },
  {
    tab: 'UTM builder',
    line: 'Add campaign tags. See which GA4 channel the visit lands in.',
    body: (
      <>
        <p className="lt-field">shop.example/spring</p>
        <p className="lt-params">
          {['utm_source=google', 'utm_medium=cpc', 'utm_campaign=spring'].map((p, i) => (
            <span key={p} className="lt-code lt-in" style={at(0.5 + i * 0.5)}>
              {p}
            </span>
          ))}
        </p>
        <p className="lt-chip lt-in" style={at(2.4)}>
          GA4: Paid Search
        </p>
      </>
    ),
  },
]

export function LabTeaser() {
  return (
    <div aria-hidden="true" className="lt">
      <ul className="lt-tabs">
        {TOOLS.map((t, i) => (
          <li key={t.tab} style={{ '--i': i } as CSSProperties}>
            {t.tab}
          </li>
        ))}
      </ul>
      <div className="lt-stage">
        {TOOLS.map((t, i) => (
          <div key={t.tab} className="lt-scene" style={{ '--i': i } as CSSProperties}>
            {t.body}
            <p className="lt-line">{t.line}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
