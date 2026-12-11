import type { CSSProperties, ReactNode } from 'react'
import './ProjectScenes.css'

// One animated picture per project: the product doing its job. Sample content is
// illustrative; every number comes from the project's own file. Server component,
// CSS only. Wide covers show both panels; narrow ones alternate panel A and B.

const T = (x: number, y: number, s: string, c = 'x', mid = false) => (
  <text x={x} y={y} className={c} textAnchor={mid ? 'middle' : undefined}>
    {s}
  </text>
)
const R = (x: number, y: number, w: number, h: number, c = 'pn', rx = 8) => (
  <rect x={x} y={y} width={w} height={h} rx={rx} className={c} />
)
/** Appears at n% of the loop. */
const At = ({ n, children }: { n: number; children: ReactNode }) => (
  <g className={`at a${n}`}>{children}</g>
)
const Chip = (x: number, y: number, w: number, label: string, brand = false) => (
  <>
    {R(x, y, w, 24, brand ? 'br' : 'pn', 6)}
    {T(x + w / 2, y + 16, label, brand ? 'm on' : 'm', true)}
  </>
)

interface Scene {
  /** Width of the narrow window, and how far each panel moves to sit in its centre. */
  w: number
  a: number
  b: number
  panelA: ReactNode
  panelB: ReactNode
}

const SCENES: Record<string, Scene> = {
  pare: {
    w: 340,
    a: 65,
    b: -203,
    panelA: (
      <>
        {R(20, 24, 170, 168)}
        {R(34, 38, 142, 96, 'dz')}
        <g className="drop">
          {R(70, 52, 70, 62, 'tr', 6)}
          <circle cx="90" cy="72" r="8" className="br" />
          <path d="M76 106l20-22 14 14 10-8 14 16z" className="br" />
        </g>
        {T(105, 154, 'photo.jpg', 'm', true)}
        {T(105, 172, 'stays on your device', 'mu', true)}
      </>
    ),
    panelB: (
      <>
        {T(212, 36, 'encoding in a worker pool', 'mu')}
        {['AVIF', 'WebP', 'JPEG'].map((f, i) => (
          <g key={f}>
            {T(212, 64 + i * 30, f, 'm')}
            {R(260, 53 + i * 30, 275, 14, 'tr', 7)}
            {R(260, 53 + i * 30, [112, 160, 232][i], 14, `br grow g${[25, 35, 40][i]}`, 7)}
          </g>
        ))}
        <At n={50}>
          {R(212, 134, 323, 76, 'code')}
          {T(224, 152, '<picture>', 'kw')}
          {T(236, 168, '<source type="image/avif">', 'co')}
          {T(236, 184, '<img width="1200" height="800">', 'co')}
          {T(224, 201, '</picture>', 'kw')}
        </At>
        <At n={70}>{Chip(434, 142, 92, '✓ copied', true)}</At>
      </>
    ),
  },
  praxis: {
    w: 316,
    a: -12,
    b: -281,
    panelA: (
      <>
        {R(20, 18, 300, 190)}
        {T(36, 42, 'Closures · question', 'mu')}
        {T(36, 66, 'Why does the counter keep its value?', 'h')}
        {[
          'It is stored on the window object',
          'The inner function keeps its scope alive',
          'const variables are never collected',
        ].map((o, i) => (
          <g key={o}>
            {R(34, 80 + i * 32, 272, 26, 'tr', 6)}
            {T(46, 97 + i * 32, o, 's')}
          </g>
        ))}
        <At n={20}>
          {R(34, 80, 272, 26, 'bad', 6)}
          {T(288, 98, '✕', 'm')}
        </At>
        <At n={35}>
          {R(34, 112, 272, 26, 'good', 6)}
          {T(288, 130, '✓', 'm')}
        </At>
        <At n={40}>{T(36, 192, 'Every option explains why.', 'mu')}</At>
      </>
    ),
    panelB: (
      <>
        <At n={55}>
          {R(338, 30, 202, 44, 'ask', 12)}
          {T(350, 50, 'Interviewer: why alive?', 's')}
          {T(350, 66, 'What still points to it?', 's')}
        </At>
        <At n={65}>
          {R(372, 84, 168, 30, 'br', 12)}
          {T(384, 103, 'The returned function.', 's on')}
        </At>
        <At n={80}>
          {R(338, 124, 202, 44, 'ask', 12)}
          {T(350, 144, 'And when is it freed?', 's')}
          {T(350, 160, 'Prove it.', 'h')}
        </At>
        <At n={85}>{Chip(338, 180, 202, 'queued for review · SM-2')}</At>
      </>
    ),
  },
  'build-components': {
    w: 370,
    a: -10,
    b: -279,
    panelA: (
      <>
        {R(18, 18, 150, 190)}
        {T(32, 40, 'Configure', 'mu')}
        {T(32, 68, 'Range', 's')}
        {T(32, 100, 'DD/MM/YYYY', 'm')}
        {T(32, 132, 'Min and max', 's')}
        {[
          [56, 25],
          [120, 50],
        ].map(([y, n]) => (
          <g key={y}>
            {R(122, y, 32, 18, 'tr', 9)}
            <circle cx="131" cy={y + 9} r="6" className="knob" />
            <At n={n}>
              {R(122, y, 32, 18, 'br', 9)}
              <circle cx="145" cy={y + 9} r="6" fill="#fff" />
            </At>
          </g>
        ))}
        {R(182, 18, 190, 190)}
        {R(194, 30, 166, 26, 'tr', 6)}
        {T(204, 47, '12/03/2026', 'm')}
        <At n={40}>{T(284, 47, '→ 18/03', 'm')}</At>
        {Array.from({ length: 31 }, (_, i) => {
          const x = 196 + (i % 7) * 24
          const y = 68 + Math.floor(i / 7) * 26
          const end = i === 11 || i === 17
          return (
            <g key={i}>
              {i > 11 && i <= 17 && (
                <At n={i < 15 ? 35 : 40}>{R(x, y, 22, 22, end ? 'br' : 'soft', 5)}</At>
              )}
              {i === 11 && R(x, y, 22, 22, 'br', 5)}
              {T(x + 11, y + 15, String(i + 1), end ? 'd on' : 'd', true)}
            </g>
          )
        })}
      </>
    ),
    panelB: (
      <>
        {R(386, 18, 156, 190, 'code')}
        {Chip(396, 28, 62, 'React', true)}
        {R(462, 28, 70, 24, 'off', 6)}
        {T(497, 44, 'HTML', 'co', true)}
        <At n={55}>
          {T(398, 78, '<DatePicker', 'kw')}
          {T(410, 96, 'range', 'co')}
        </At>
        <At n={65}>
          {T(410, 114, 'format="DD/MM"', 'co')}
          {T(410, 132, 'min={start}', 'co')}
        </At>
        <At n={70}>
          {T(410, 150, 'max={end}', 'co')}
          {T(398, 168, '/>', 'kw')}
        </At>
        <At n={85}>{Chip(396, 176, 136, '✓ axe + keyboard')}</At>
      </>
    ),
  },
  'motion-lab': {
    w: 366,
    a: -12,
    b: -282,
    panelA: (
      <>
        {R(20, 16, 350, 156, 'code', 10)}
        {[
          [
            'image-sequence scrub',
            Array.from({ length: 6 }, (_, k) => (
              <g key={k}>
                {R(44 + k * 52, 52, 40, 64, 'soft', 4)}
                <circle cx={64 + k * 52} cy={104 - k * 9} r="10" className="br" />
              </g>
            )),
          ],
          [
            'WebGL scene',
            <g className="spin" key="3d">
              <path d="M195 40l60 34v52l-60 34-60-34V74z" className="ln" />
              <path d="M135 74l60 34 60-34M195 108v52" className="ln" />
            </g>,
          ],
          [
            'kinetic type',
            <text key="type" x="195" y="112" textAnchor="middle" className="big">
              MOVE
            </text>,
          ],
          [
            'horizontal parallax',
            // clipped to the preview frame so the strip never leaves it
            <svg key="strip" x="30" y="50" width="330" height="76">
              <g className="slide">
                {Array.from({ length: 6 }, (_, k) => (
                  <rect
                    key={k}
                    x={k * 96}
                    width="84"
                    height="76"
                    rx="8"
                    className={k % 2 ? 'soft' : 'br'}
                  />
                ))}
              </g>
            </svg>,
          ],
          [
            'SVG storytelling',
            <path
              key="draw"
              d="M44 128C90 20 150 20 190 90S290 160 346 52"
              className="ln drawp"
              pathLength={1}
            />,
          ],
        ].map(([name, art], i) => (
          <g key={String(name)} className={`seg s${i}`}>
            {art}
            {R(30, 140, 190, 22, 'ask', 6)}
            {T(40, 155, `${i + 1}/5  ${name}`, 'm')}
          </g>
        ))}
        {R(20, 182, 350, 8, 'tr', 4)}
        {R(20, 182, 350, 8, 'br scrub', 4)}
      </>
    ),
    panelB: (
      <>
        {T(388, 34, 'Mobile budget', 'mu')}
        {[
          ['LCP', '< 2.5s'],
          ['INP', '< 200ms'],
          ['CLS', '< 0.1'],
        ].map(([k, v], i) => (
          <g key={k}>
            {R(388, 46 + i * 50, 154, 42)}
            {T(400, 72 + i * 50, k, 'h')}
            <text x={530} y={72 + i * 50} className="m" textAnchor="end">
              {v}
            </text>
            {R(400, 80 + i * 50, 130, 3, `br grow g${[55, 65, 70][i]}`, 2)}
          </g>
        ))}
      </>
    ),
  },
}

export const hasProjectScene = (slug: string) => slug in SCENES

export function ProjectScene({ slug }: { slug: string }) {
  const s = SCENES[slug]
  return (
    <div
      className="cv"
      style={{ '--w': s.w, '--a': `${s.a}px`, '--b': `${s.b}px` } as CSSProperties}
    >
      <div className="cv-fit">
        <svg viewBox="0 0 560 222" focusable="false">
          <g className="pA">{s.panelA}</g>
          <g className="pB">{s.panelB}</g>
        </svg>
      </div>
    </div>
  )
}
