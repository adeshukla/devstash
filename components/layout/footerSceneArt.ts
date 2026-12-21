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

// ── Side-wall pictures, drawn in the wall's own perspective ───────────────────────────
// u: 0 at the back-wall corner → 1 at the edge of the view; v: 0 ceiling → 1 floor.
const wallPt = (side: 'L' | 'R', u: number, v: number) => {
  const x = side === 'L' ? -90 * u : 1920 + 90 * u
  const top = -52.5 * u
  const bot = 476 + 84 * u
  return `${x.toFixed(1)},${(top + v * (bot - top)).toFixed(1)}`
}
const wallQuad = (side: 'L' | 'R', u0: number, u1: number, v0: number, v1: number) =>
  [wallPt(side, u0, v0), wallPt(side, u1, v0), wallPt(side, u1, v1), wallPt(side, u0, v1)].join(' ')
/** A framed picture on a side wall; `glyph` gets a function mapping a 0..1 square onto the picture. */
function sidePicture(
  side: 'L' | 'R',
  glyph: (p: (a: number, b: number) => string) => string
): string {
  const [u0, u1, v0, v1] = [0.1, 0.42, 0.26, 0.6]
  const iu = (u1 - u0) * 0.1
  const iv = (v1 - v0) * 0.1
  const p = (a: number, b: number) =>
    wallPt(side, u0 + iu + a * (u1 - u0 - 2 * iu), v0 + iv + b * (v1 - v0 - 2 * iv))
  return `<polygon points="${wallQuad(side, u0, u1, v0, v1)}" fill="#2B2731"/>
<polygon points="${wallQuad(side, u0 + iu, u1 - iu, v0 + iv, v1 - iv)}" fill="#E8EAF2" opacity=".92"/>
${glyph(p)}
<polygon points="${wallQuad(side, u0, u1, v0, v1)}" fill="#000" opacity=".2"/>`
}
const ring = (p: (a: number, b: number) => string, cx: number, cy: number, r: number) =>
  Array.from({ length: 28 }, (_, i) => {
    const t = (i / 28) * Math.PI * 2
    return p(cx + r * Math.cos(t), cy + r * Math.sin(t))
  }).join(' ')
// Dusk landscape print: sun, two ridges, a strip of lake.
const landscape = (
  p: (a: number, b: number) => string
) => `<polygon points="${p(0, 0)} ${p(1, 0)} ${p(1, 1)} ${p(0, 1)}" fill="#F3D7A6"/>
<polygon points="${ring(p, 0.68, 0.3, 0.1)}" fill="#E8704F"/>
<polygon points="${p(0, 0.72)} ${p(0.28, 0.34)} ${p(0.52, 0.66)} ${p(0.72, 0.44)} ${p(1, 0.72)} ${p(1, 0.8)} ${p(0, 0.8)}" fill="#7C86B8"/>
<polygon points="${p(0, 0.86)} ${p(0.2, 0.6)} ${p(0.42, 0.8)} ${p(0.62, 0.58)} ${p(1, 0.9)} ${p(1, 1)} ${p(0, 1)}" fill="#3B4577"/>
<polygon points="${p(0, 0.86)} ${p(1, 0.9)} ${p(1, 1)} ${p(0, 1)}" fill="#5B6AA6" opacity=".55"/>`
// A record in its sleeve: black disc, grooves, amber label.
const vinyl = (
  p: (a: number, b: number) => string
) => `<polygon points="${p(0, 0)} ${p(1, 0)} ${p(1, 1)} ${p(0, 1)}" fill="#2B2F45"/>
<polygon points="${ring(p, 0.5, 0.5, 0.44)}" fill="#0B0D14"/>
<polygon points="${ring(p, 0.5, 0.5, 0.33)}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width=".8"/>
<polygon points="${ring(p, 0.5, 0.5, 0.25)}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width=".8"/>
<polygon points="${ring(p, 0.5, 0.5, 0.15)}" fill="#F59E0B"/>
<polygon points="${ring(p, 0.5, 0.5, 0.03)}" fill="#2B2F45"/>`

// ── Floor: boards run toward the back wall, so their edges converge on the vanishing point ──
const VP = { x: 960, y: 300 }
const floorLine = (xb: number) => {
  const xf = VP.x + ((xb - VP.x) * (560 - VP.y)) / (476 - VP.y)
  return `M${xb} 476L${xf.toFixed(0)} 560`
}
const FLOOR_XS = Array.from({ length: 21 }, (_, i) => -240 + i * 120)
const FLOOR_BOARDS = `<g class="fs-floor" aria-hidden="true"><defs><clipPath id="frFloorClip"><polygon points="0,476 1920,476 2010,560 -90,560"/></clipPath>
<linearGradient id="frFloorG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>
<g clip-path="url(#frFloorClip)"><rect x="-90" y="476" width="2100" height="84" fill="url(#frFloorG)"/>
<path d="${FLOOR_XS.map(floorLine).join('')}" stroke="#2A1B10" stroke-opacity=".45" stroke-width="1.3" fill="none"/>
<path d="M-90 499H2010M-90 526H2010" stroke="#2A1B10" stroke-opacity=".0" fill="none"/>
${FLOOR_XS.slice(0, -1)
  .map((xb, i) => {
    // one staggered end joint per board, at a depth that changes board to board
    const y = [490, 512, 536, 500, 522, 546][i % 6]
    const f = (y - VP.y) / (476 - VP.y)
    const xa = VP.x + (xb - VP.x) * f
    const xc = VP.x + (xb + 120 - VP.x) * f
    return `<path d="M${xa.toFixed(0)} ${y}L${xc.toFixed(0)} ${y}" stroke="#2A1B10" stroke-opacity=".4" stroke-width="1.1"/>`
  })
  .join('')}</g></g>`

// ── Window depth: the wall is thick, so its top and left edges throw a shadow on the glass ──
const WINDOW_EDGE =
  '<rect x="338" y="78" width="654" height="220" fill="none" stroke="#3B3542" style="stroke-width:2"/>'
const WINDOW_DEPTH = `<g class="fs-wdepth" aria-hidden="true" style="clip-path:url(#frWin)">
<defs><linearGradient id="frWinTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="frWinLeft" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="frWinGlare" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<rect x="338" y="78" width="654" height="26" fill="url(#frWinTop)"/>
<rect x="338" y="78" width="30" height="220" fill="url(#frWinLeft)"/>
<polygon points="430,78 520,78 380,298 290,298" fill="url(#frWinGlare)"/>
<polygon points="760,78 800,78 660,298 620,298" fill="url(#frWinGlare)"/>
</g>
<rect x="316" y="304" width="698" height="2.5" rx="1" fill="#fff" opacity=".16"/>`

// ── Entrance: a door leaf that swings open before he steps out of the dark hallway ──
const DOOR_FRAME_TOP = '<rect x="44" y="66" width="170" height="12" fill="#4E4757"/>'
const DOOR_LEAF = `<polygon points="54,78 80,92 80,460 54,476" style="fill:color-mix(in srgb,var(--fs-wall) 52%,#6f6879)"/><polygon points="54,78 80,92 80,460 54,476" fill="#000" opacity=".16"/><circle cx="76" cy="286" r="2" fill="#D9C58B"/>
<polygon class="fs-spill" points="56,476 202,476 330,560 -80,560" fill="url(#frSpill)"/>
<defs><linearGradient id="frSpill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9B8" stop-opacity=".22"/><stop offset="1" stop-color="#FFE9B8" stop-opacity="0"/></linearGradient><clipPath id="frDoorClip"><rect x="84" y="-700" width="2100" height="1400"/></clipPath></defs>`

const SIDE_ART = `<g class="fs-sideart" aria-hidden="true">${sidePicture('R', vinyl)}${sidePicture('L', landscape)}</g>`

const FLOOR_ROW = '<rect x="0" y="526" width="1920" height="1.2" fill="#47311F"/>'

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
  [CEIL_EDGE, CEIL_EDGE + ROOM_DEPTH + SIDE_ART],
  [FLOOR_ROW, FLOOR_ROW + FLOOR_BOARDS],
  [WINDOW_EDGE, WINDOW_EDGE + WINDOW_DEPTH],
  [DOOR_FRAME_TOP, DOOR_FRAME_TOP + DOOR_LEAF],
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

// ── City detail: window grids, roofs, antennas, a water tank, edge light ──────────────
const rectsOf = (markup: string, fill: string) =>
  [
    ...(markup.match(new RegExp(`<g fill="${fill}">([\\s\\S]*?)</g>`))?.[1] ?? '').matchAll(
      /<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/g
    ),
  ]
    .map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4] }))
    .filter((b) => b.w > 12 && b.h > 20)
function cityDetail(markup: string): string {
  const near = rectsOf(markup, '#13172F')
  const far = rectsOf(markup, '#1A1F42')
  const dark = 'color-mix(in srgb,var(--fs-bld-b) 62%,#000)'
  const glass = 'color-mix(in srgb,var(--fs-bld-b) 78%,#fff)'
  let out = `<g class="fs-citydetail" aria-hidden="true"><defs><pattern id="frWinGrid" width="9" height="11" patternUnits="userSpaceOnUse"><rect x="2.5" y="3" width="3.6" height="4.6" fill="${glass}" opacity=".42"/></pattern>
<pattern id="frWinGridFar" width="8" height="10" patternUnits="userSpaceOnUse"><rect x="2" y="3" width="3" height="4" fill="color-mix(in srgb,var(--fs-bld-a) 80%,#fff)" opacity=".3"/></pattern></defs>`
  const TINTS = ['#7C6CF0', '#19B5A5', '#E8628C', '#F4B04A', '#4C93FF']
  out += `<defs>${TINTS.map((c, k) => `<linearGradient id="frT${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".5"/><stop offset="1" stop-color="${c}" stop-opacity=".12"/></linearGradient>`).join('')}</defs>`
  const tint = (b: { x: number; y: number; w: number; h: number }, i: number, o: number) =>
    `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="url(#frT${i % TINTS.length})" opacity="${o}"/>`
  for (const [i, b] of far.entries()) {
    out += tint(b, i + 2, 0.4)
    out += `<rect x="${b.x + 3}" y="${b.y + 6}" width="${b.w - 6}" height="${b.h - 10}" fill="url(#frWinGridFar)"/>`
    if (b.w % 3 === 0)
      out += `<rect x="${b.x + b.w / 2}" y="${b.y - 9}" width="1" height="9" fill="color-mix(in srgb,var(--fs-bld-a) 75%,#000)"/>`
  }
  near.forEach((b, i) => {
    out += tint(b, i, 0.75)
    out += `<rect x="${b.x + 4}" y="${b.y + 8}" width="${b.w - 8}" height="${b.h - 14}" fill="url(#frWinGrid)"/>`
    out += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="2.5" fill="#fff" opacity=".12"/><rect x="${b.x}" y="${b.y}" width="1.5" height="${b.h}" fill="#fff" opacity=".1"/><rect x="${b.x + b.w - 2}" y="${b.y}" width="2" height="${b.h}" fill="#000" opacity=".14"/>`
    const cx = b.x + b.w / 2
    if (i % 3 === 0) {
      out += `<rect x="${cx}" y="${b.y - 16}" width="1.2" height="16" fill="${dark}"/><rect x="${cx - 4}" y="${b.y - 10}" width="9" height="1" fill="${dark}"/><circle class="fs-beacon" cx="${cx + 0.6}" cy="${b.y - 16}" r="1.4" fill="#FF5A5A"/>`
    } else if (i % 3 === 1) {
      out += `<rect x="${b.x + 6}" y="${b.y - 9}" width="12" height="9" rx="1" fill="${dark}"/><polygon points="${b.x + 5},${b.y - 9} ${b.x + 12},${b.y - 14} ${b.x + 19},${b.y - 9}" fill="${dark}"/><rect x="${b.x + 8}" y="${b.y - 1}" width="1.2" height="1" fill="${dark}"/>`
    } else {
      out += `<rect x="${b.x + 5}" y="${b.y - 5}" width="9" height="5" fill="${dark}"/><rect x="${b.x + b.w - 15}" y="${b.y - 4}" width="8" height="4" fill="${dark}"/>`
    }
  })
  return out + '</g>'
}

// Cars: headlights (cream, with a beam ahead) and tail lights are a night thing only (see CSS).
const CAR_HUES = ['fs-c1', 'fs-c2', 'fs-c3', 'fs-c4']
function fixCars(markup: string): string {
  let n = 0
  markup = markup.replace(
    /<rect (x="-?\d+" y="\d+" width="24" height="6" rx="2") fill="#232A52"\/>/g,
    (_m, a) => `<rect class="${CAR_HUES[n++ % CAR_HUES.length]}" ${a} fill="#232A52"/>`
  )
  // the left-moving lane had a red streak trailing it; give it a forward beam like the other lane
  return markup.replace(
    /(<rect (?:class="[^"]*" )?x="(-?\d+)" y="281" width="24" height="6"[^>]*\/>)<rect x="-?\d+" y="283" width="22" height="1\.6" rx="\.8" fill="#FF5A5A" opacity="\.45"\/>/g,
    (_m, car, x) =>
      `${car}<rect x="${+x - 22}" y="283" width="22" height="1.6" rx=".8" fill="#FFF1C2" opacity=".45"/>`
  )
}

// He steps out of the hallway: clip him to the doorway's left jamb and let him grow in from depth.
function wrapWalker(markup: string): string {
  const open = '<g class="g-wRoot">'
  const rootAt = markup.indexOf(open)
  if (rootAt < 0) return markup
  // his floor shadow is a sibling just before him; it must arrive with him, not wait at the door
  const shadow = '<g class="g-wShadow">'
  const shadowAt = markup.lastIndexOf(shadow, rootAt)
  const start = shadowAt >= 0 && rootAt - shadowAt < 200 ? shadowAt : rootAt
  const re = /<g[\s>]|<\/g>/g
  re.lastIndex = rootAt
  let depth = 0
  for (let m = re.exec(markup); m; m = re.exec(markup)) {
    depth += m[0] === '</g>' ? -1 : 1
    if (depth === 0) {
      const end = m.index + 4
      return `${markup.slice(0, start)}<g clip-path="url(#frDoorClip)"><g class="fs-entry">${markup.slice(start, end)}</g></g>${markup.slice(end)}`
    }
  }
  return markup
}

export function patchFooterScene(markup: string): string {
  // the old stagger seams were vertical ticks; the converging boards replace them
  let out = wrapWalker(fixCars(markup)).replace(
    /<rect x="\d+" y="(?:478|500|527)" width="1\.2" height="\d+" fill="#47311F"\/>/g,
    ''
  )
  // the night darkness and light clip stop at the back wall; the ceiling and side walls need them too
  out = out
    .replace(
      'd="M0 0H1920V560H0Z M338 78V298H992V78Z"',
      'd="M-90 -52.5H2010V560H-90Z M338 78V298H992V78Z"'
    )
    .replace(
      'd="M0 0H1920V560H0Z M338 78H992V298H338Z"',
      'd="M-90 -52.5H2010V560H-90Z M338 78H992V298H338Z"'
    )
  for (const [from, to] of PATCHES) out = out.replace(from, to)
  out = out
    .replace(
      '<path class="ln" transform="rotate(350)"',
      '<path class="ln fs-hh" transform="rotate(350)"'
    )
    .replace(
      '<path class="ln" transform="rotate(240)"',
      '<path class="ln fs-mh" transform="rotate(240)"'
    )
  const lit = '<g fill="#E8C778" opacity=".75">'
  return out.replace(lit, cityDetail(markup) + lit)
}
