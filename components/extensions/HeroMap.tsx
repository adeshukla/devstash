import { extensions } from '@/content/metadata/extensions'

const CENTRE = [380, 280]
const SPOTS = [
  [130, 90],
  [600, 70],
  [680, 330],
  [430, 500],
  [90, 380],
]
const CODE = [
  [130, '#ff7ab8'],
  [200, '#7cc4ff'],
  [160, '#4ade80'],
  [220, '#9ca3af'],
  [110, '#fbbf24'],
  [180, '#7cc4ff'],
] as const

const wire = ([x, y]: number[]) => {
  const mid = (CENTRE[0] + x) / 2
  return `M${CENTRE[0]} ${CENTRE[1]}C${mid} ${CENTRE[1]} ${mid} ${y} ${x} ${y}`
}

/** The editor in the middle, the five extensions plugged into it. */
export function HeroMap() {
  const [cx, cy] = CENTRE
  return (
    <svg
      className="map h-auto w-full overflow-visible"
      viewBox="0 0 770 600"
      role="group"
      aria-label="Five extensions plugged into your editor"
    >
      <g aria-hidden="true">
        {Array.from({ length: 26 }, (_, i) => (
          <circle
            key={i}
            className="bub"
            cx={((i * 149) % 750) + 10}
            cy={600}
            r={3 + ((i * 5) % 9)}
            style={{ animationDelay: `-${i * 0.53}s`, animationDuration: `${9 + (i % 5) * 2}s` }}
          />
        ))}
        {extensions.map((e, i) => (
          <g key={e.slug} className={`wire wire-${i}`}>
            <path className="base" d={wire(SPOTS[i])} pathLength={1} />
            <path className="flow" d={wire(SPOTS[i])} stroke={e.accent} />
          </g>
        ))}
        <rect className="editor" x={cx - 150} y={cy - 105} width={300} height={210} rx={14} />
        <path className="rule" d={`M${cx - 150} ${cy - 72}h300`} />
        {['#ff5f57', '#febc2e', '#28c840'].map((c, i) => (
          <circle key={c} cx={cx - 130 + i * 17} cy={cy - 89} r={5} fill={c} />
        ))}
        {CODE.map(([w, fill], i) => (
          <rect
            key={i}
            className="typ"
            x={cx - 126 + (i % 3 === 0 ? 0 : 22)}
            y={cy - 52 + i * 24}
            width={w}
            height={9}
            rx={4.5}
            fill={fill}
            style={{ animationDelay: `${0.5 + i * 0.28}s` }}
          />
        ))}
      </g>

      {extensions.map((e, i) => (
        <a
          key={e.slug}
          href={`#watch-${e.slug}`}
          className={`node node-${i}`}
          aria-label={`Watch Stackfizz ${e.name}`}
        >
          <g transform={`translate(${SPOTS[i][0]} ${SPOTS[i][1]})`}>
            <g className="float" style={{ animationDelay: `-${i * 0.8}s` }}>
              <circle className="halo" r={52} />
              <circle className="spin" r={52} stroke={e.accent} />
              <image
                href={`/images/extensions/${e.slug}.png`}
                x={-32}
                y={-32}
                width={64}
                height={64}
              />
              <text y={78}>{e.name}</text>
            </g>
          </g>
        </a>
      ))}
    </svg>
  )
}
