// Extra art and copy fixes patched into the generated footer scene
// (public/images/animations/footer-room.svg) when it is inlined. The scene file is
// built from scripts/footer-room, so everything added here sits beside it and the
// character, desk and screens are never touched. Colours come from FooterScene.css.

const WALL_RECT = '<rect x="0" y="0" width="1920" height="476" fill="#3A3441"/>'
const CEIL_EDGE = '<rect x="0" y="16" width="1920" height="2" fill="#221F27"/>'
// Box-room depth: the ceiling and both side walls recede toward a vanishing point at the centre,
// so the scene reads as a room you look into, not a flat wall. Black and white overlays keep
// it theme-neutral (the wall colours underneath come from FooterScene.css).
const ROOM_DEPTH = `<g class="fs-depth" aria-hidden="true">
<defs><linearGradient id="frCeilG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
<linearGradient id="frSideL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
<linearGradient id="frSideR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>
<rect x="-90" y="476" width="90" height="84" style="fill:var(--fs-floor)"/>
<rect x="1920" y="476" width="90" height="84" style="fill:var(--fs-floor)"/>
<polygon points="-90,-52.5 2010,-52.5 1920,0 0,0" style="fill:var(--fs-ceil)"/>
<polygon points="-90,-52.5 2010,-52.5 1920,0 0,0" fill="url(#frCeilG)"/>
<polygon points="-90,-52.5 0,0 0,476 -90,560" style="fill:var(--fs-wall)"/>
<polygon points="-90,-52.5 0,0 0,476 -90,560" fill="url(#frSideL)"/>
<polygon points="2010,-52.5 1920,0 1920,476 2010,560" style="fill:var(--fs-wall)"/>
<polygon points="2010,-52.5 1920,0 1920,476 2010,560" fill="url(#frSideR)"/>
<path d="M0 0L-90 -52.5M1920 0L2010 -52.5M0 476L-90 560M1920 476L2010 560M0 0V476M1920 0V476" stroke="#fff" stroke-opacity=".14" stroke-width="1.2" fill="none"/>
<path d="M120 0L41 -52.5M420 0L369 -52.5M720 0L698 -52.5M1020 0L1026 -52.5M1320 0L1354 -52.5M1620 0L1682 -52.5M1800 0L1879 -52.5" stroke="#fff" stroke-opacity=".07" stroke-width="3" fill="none"/>
<g fill="#2B2731"><rect x="249" y="-46" width="2" height="64"/><rect x="639" y="-46" width="2" height="64"/><rect x="1039" y="-46" width="2" height="64"/><ellipse cx="250" cy="-46" rx="9" ry="2.5"/><ellipse cx="640" cy="-46" rx="9" ry="2.5"/><ellipse cx="1040" cy="-46" rx="9" ry="2.5"/></g>
</g>`

const SKY_LAST = '<rect x="338" y="218" width="654" height="80" fill="#1E244D"/>'
const KEY_STRIP = '<rect x="1262" y="326" width="116" height="1" fill="#2A3649"/>'
const MAT_LOGO =
  '<text x="1404" y="331.5" class="wm" style="font-size:5.5px"><tspan fill="#3B82F6">Dev</tspan><tspan fill="#F3F4F6" opacity=".7">Stash</tspan></text>'

// A to-do note pinned on the bare wall behind the desk lamp, lit by it.
const TODO = `<g class="fs-todo">
<rect class="fs-art-frame" x="1150" y="196" width="92" height="108" rx="3"/>
<rect class="fs-art-paper" x="1155" y="201" width="82" height="98" rx="1.5"/>
<rect class="fs-art-pin" x="1190" y="193" width="6" height="6" rx="3"/>
<text x="1163" y="216" class="mono fs-art-title" style="font-size:7px;font-weight:700">TODO</text>
<rect class="fs-art-soft" x="1163" y="221" width="66" height="1"/>
${[
  ['fix LCP', true],
  ['a11y pass', true],
  ['ship it', true],
  ['blog post', false],
  ['coffee', false],
]
  .map(([label, done], i) => {
    const y = 233 + i * 13
    return `<rect class="fs-art-box" x="1163" y="${y - 6}" width="6.5" height="6.5" rx="1.2"/>${
      done
        ? `<path class="fs-art-tick" d="M1164.4 ${y - 2.6} l1.8 1.9 l3 -4" fill="none" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><text x="1173" y="${y}" class="mono fs-art-done" style="font-size:5.6px">${label}</text><rect class="fs-art-strike" x="1173" y="${y - 2}" width="${String(label).length * 3.1}" height=".7"/>`
        : `<text x="1173" y="${y}" class="mono fs-art-ink" style="font-size:5.6px">${label}</text>`
    }`
  })
  .join('')}
<path class="fs-art-tick fs-todo-last" d="M1164.4 ${233 + 4 * 13 - 2.6} l1.8 1.9 l3 -4" fill="none" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
</g>`

// Day-only sky life: two clouds and a pair of birds drifting across the window.
const DAY_SKY = `<g class="fs-day">
<g class="fs-cloud c1"><ellipse cx="0" cy="130" rx="46" ry="9"/><ellipse cx="-16" cy="124" rx="24" ry="10"/><ellipse cx="14" cy="122" rx="20" ry="11"/></g>
<g class="fs-cloud c2"><ellipse cx="0" cy="172" rx="38" ry="7"/><ellipse cx="-12" cy="167" rx="18" ry="8"/><ellipse cx="12" cy="166" rx="15" ry="9"/></g>
<g class="fs-bird b1"><path d="M0 0 q4 -5 8 0 q4 -5 8 0" fill="none" stroke-width="1.3" stroke-linecap="round"/></g>
<g class="fs-bird b2"><path d="M0 0 q3 -4 6 0 q3 -4 6 0" fill="none" stroke-width="1.1" stroke-linecap="round"/></g>
</g>`

// Day-only dust motes drifting in the light that falls from the window.
const MOTES = `<g class="fs-day fs-motes">${Array.from({ length: 12 }, (_, i) => {
  const x = 370 + ((i * 53) % 600)
  const y = 330 + ((i * 37) % 120)
  return `<circle class="m m${i % 4}" cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.4 : 1}"/>`
}).join('')}</g>`

// Mechanical keyboard: three rows of keycaps, a spacebar, a few accent keys, and a
// handful that light up as if typed.
function keys(): string {
  let out = '<g class="fs-keys">'
  const row = (y: number, x0: number, n: number, w: number) => {
    for (let i = 0; i < n; i++)
      out += `<rect class="fs-k" x="${(x0 + i * (w + 0.5)).toFixed(2)}" y="${y}" width="${w}" height="1.5" rx=".4"/>`
  }
  row(324.9, 1260.6, 28, 3.7)
  row(326.7, 1261.4, 27, 3.7)
  row(328.5, 1262.2, 5, 4.6)
  out += '<rect class="fs-k fs-space" x="1286" y="328.5" width="48" height="1.5" rx=".4"/>'
  row(328.5, 1335.2, 5, 4.6)
  out += '<rect class="fs-k fs-k-accent" x="1360.2" y="324.9" width="7" height="1.5" rx=".4"/>'
  out += '<rect class="fs-k fs-k-purple" x="1368.2" y="326.7" width="9" height="1.5" rx=".4"/>'
  for (const [i, x, y] of [
    [0, 1281, 324.9],
    [1, 1306, 326.7],
    [2, 1294, 324.9],
    [3, 1322, 326.7],
    [4, 1340, 324.9],
    [5, 1272, 326.7],
    [6, 1352, 326.7],
  ] as const)
    out += `<rect class="fs-press p${i}" x="${x}" y="${y}" width="3.7" height="1.5" rx=".4"/>`
  return out + '</g>'
}

const PATCHES: Array<[string, string]> = [
  [WALL_RECT, WALL_RECT + TODO + MOTES],
  ['viewBox="0 0 1920 560"', 'viewBox="-90 -52.5 2100 612.5"'],
  [CEIL_EDGE, CEIL_EDGE + ROOM_DEPTH],
  [SKY_LAST, SKY_LAST + DAY_SKY],
  [MAT_LOGO, ''],
  [KEY_STRIP, keys()],
  // Screen copy follows the live hero on the home page.
  ['>Available for frontend roles</text>', '>Available now · Frontend roles and freelance</text>'],
  [
    'y="265" fill="url(#frHead)">fast, accessible,',
    'y="265" fill="url(#frHead)">Fast, accessible,',
  ],
]

export function patchFooterScene(markup: string): string {
  let out = markup
  for (const [from, to] of PATCHES) out = out.replace(from, to)
  return out
}
