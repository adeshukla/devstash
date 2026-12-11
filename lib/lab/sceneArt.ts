// Scenes for the illustration generator: props drawn here, people from sceneParts.json.
// The SVG string is put into the page as HTML, so every value from a visitor goes through
// cleanState first.

import { ACTS, always, run, show, spansOf, swing, wrap, type Act, type Line } from './sceneStory.ts'

export { ACTS, type Act, type Line }

type N = number
type S = string

export interface Parts {
  pose: Record<string, { svg: string; box: number[] }>
  hair: Record<string, string>
  face: Record<string, string>
  beard: Record<string, string>
  glasses: Record<string, string>
}

export const COLOR_KEYS = ['bg', 'panel', 'soft', 'accent', 'accent2', 'text'] as const
export type ColorKey = (typeof COLOR_KEYS)[number]
export type Colors = Record<ColorKey | 'ink' | 'legs', string>
export type SceneTheme = 'light' | 'dark'

export const PART_KEYS = ['pose', 'face', 'hair', 'beard', 'glasses'] as const
export const PERSON_COLORS = ['skin', 'hairColor', 'top', 'legs'] as const

export interface Person {
  pose: string
  face: string
  hair: string
  beard: string
  glasses: string
  flip: boolean
  skin: string
  hairColor: string
  /** null follows the theme */
  top: string | null
  legs: string | null
  topRole: 'accent' | 'accent2' | 'panel'
  /** moved from the scene's own spot, in picture units */
  dx: number
  dy: number
  size: number
  hidden: boolean
  act: Act
}
export type PersonEdit = Partial<
  Omit<Person, 'topRole' | 'top' | 'legs'> & { top: string; legs: string }
>

/** Download sizes; the scene is centred and the background fills the rest. */
export const SIZES = {
  scene: { label: 'Scene 1920×1200', w: 1920, h: 1200 },
  og: { label: 'Social card 1200×630', w: 1200, h: 630 },
  wide: { label: 'Slide 1920×1080', w: 1920, h: 1080 },
  square: { label: 'Square 1080×1080', w: 1080, h: 1080 },
} as const
export type SizeKey = keyof typeof SIZES

export interface SceneState {
  size: SizeKey
  scene: string
  shuffle: number
  /** null follows the site theme */
  theme: SceneTheme | null
  colors: Partial<Record<ColorKey, string>>
  /** null shows the scene's own headline */
  title: string | null
  motion: boolean
  transparent: boolean
  edits: PersonEdit[]
  /** people added to the scene's own cast */
  added: number
  /** null plays the scene's own script */
  script: Line[] | null
  /** seconds each line stays on screen */
  pace: number
  props: boolean
  /** replaced words in the drawing, by position */
  words: Record<number, string>
}

type Spot = [x: number, y: number, h: number, pose: string, flip?: number, face?: string]
export interface SceneDef {
  group: string
  name: string
  title: string
  people: Spot[]
  tiles?: [number, number][]
  script?: [number, string][]
  /** board points revealed one after another */
  points?: number
  back: (t: Colors) => string
  front?: (t: Colors) => string
}

const M = (skin: string[], legs: string, feet: string[]) => ({ skin, legs, feet })
const MASK = {
  ShirtPantsWB: M(
    [
      '3.7,0 5.8,0 5.8,.8 5.2,.95 3.9,.45',
      '1.1,4.2 2.3,4.15 2.9,4.7 2.6,5.1 1.4,5',
      '8.8,4.35 9.9,4.1 9.7,4.9 8.8,4.85',
      '1.2,8.6 2.4,8.55 2.2,9.2 1.3,9.3',
      '5.4,8.45 7.1,8.45 6.9,9 5.6,9',
    ],
    '2.4,3.75 5.3,4.35 6.5,4 7.6,4.25 9,3.85 9,8.6 0,8.6 .9,5',
    ['-1,8.75 11,8.75 11,11 -1,11']
  ),
  CrossedArmsWB: M(
    [
      '4.7,.4 5.5,0 6.8,0 7.1,.7 6.4,1.15 5.3,1',
      '4.45,1.65 5.3,1.55 6.4,1.75 5.9,2.3 4.9,1.95',
      '1.8,8.75 2.9,8.8 2.8,9.35 1.7,9.1',
      '7.1,8.7 8.1,8.75 8.3,9.1 7.2,9.35',
    ],
    '2.9,3.55 6.5,3.85 8.8,3.65 9,8.8 1.5,8.8',
    ['-1,8.8 11,8.8 11,11 -1,11']
  ),
  EasingWB: M(
    [
      '5,.3 5.5,0 7,0 7.2,.8 6.5,1.35 5.7,1.1',
      '3.25,4 4.3,3.9 4.75,4.6 4.5,5.05 3.5,4.95',
      '1.5,8.2 2.6,8.35 2.2,8.9 1.4,8.7',
      '7.4,8.2 8.5,8.2 8.7,8.6 7.5,8.7',
    ],
    '2.4,4.5 5,4.35 5.2,3.65 7.7,3.2 8,4.05 9.3,4.45 9.3,8.2 1.2,8.3',
    ['-1,8.4 11,8.4 11,11 -1,11']
  ),
  PointingFingerWB: M(
    [
      '3,0 4.2,0 4.8,.75 3.9,1.05 2.8,.8',
      '8.5,1.3 9.1,.9 9.6,.35 9.9,.5 9.5,1 10.1,1.4 9.8,1.7 9.1,1.9 8.7,1.7',
      '.65,4.15 1.3,4.1 1.6,4.7 1.3,5.05 .7,4.95',
    ],
    '1.35,3.5 6.5,3.55 6.9,4.2 5.4,8.4 .9,8.4 1.2,5',
    ['-1,8.5 11,8.5 11,11 -1,11']
  ),
  RestingWB: M(
    [
      '2.9,0 4.2,0 4.8,.7 4,.95 2.8,.8 2.4,.55',
      '2.4,3.75 3.2,3.35 4.1,4.1 3.9,4.7 3,5.05 2.5,4.4',
      '5.9,4 6.5,4.1 6.35,4.55 5.9,4.6',
      '1.4,8.8 2.9,8.8 2.9,9.2 1.5,9.25',
      '6.3,8.45 7.6,8.35 8,8.8 6.6,9',
    ],
    '.9,3.9 2.4,3.9 4.1,4.2 5.8,3.9 6.6,4.2 7.7,8.5 5.2,8.6 4,6.5 3,8.8 1,8.8',
    ['-1,8.95 11,8.95 11,11 -1,11', '5.4,8.5 11,8.5 11,11 5.4,11']
  ),
  BlazerPantsWB: M(
    [
      '3.9,0 6.4,0 6.3,.9 5.2,1 4.4,.7',
      '2,3.45 3.8,3.4 4,4.1 3,4.2',
      '8.3,4.2 9,4.1 8.9,4.9 8.4,4.95',
      '1.8,8.9 3.2,8.95 3,9.35 1.7,9.2',
      '5.1,8.9 6.5,8.85 6.4,9.25 5.2,9.35',
    ],
    '3,4.3 6,4.25 8.4,4.3 8.4,4.9 7.6,6.5 7.4,8.9 5,8.95 5.4,6.5 3.9,9.05 1.4,8.9',
    ['-1,9.05 11,9.05 11,11 -1,11']
  ),
  WalkingWB: M(
    [
      '4,.2 4.6,0 6.2,0 6.7,.45 6,.75 4.5,.7',
      '1.2,1.85 2.8,2.05 2.7,3.1 4,4 5.9,4.45 5.6,4.8 4.4,4.7 3,4.1 1.5,3.2 1.15,2.4',
      '7.65,1.95 8.35,1.85 8.3,3.6 8.65,4.1 8,4.15 7.7,3.2',
      '6.3,8.75 7.7,8.7 7.7,9.1 6.4,9.2',
    ],
    '2.1,4.05 4,4.05 5,4.8 6,4.05 8.4,4.1 8.5,8.75 5.8,8.75 5.8,6 4,7 2.5,8.2 1.2,8 1.2,7.6 2.8,6',
    ['-1,8.8 11,8.8 11,11 -1,11', '-1,7.8 2,7.8 2,11 -1,11']
  ),
  RoboDanceWB: M(
    [
      '3.8,.3 4.1,0 5.2,0 5.4,.7 4.9,1 4.2,.8',
      '1,3.7 1.4,3.6 1.9,4 1.65,4.45 1.2,4.3',
      '7.3,2.75 8.2,2.75 9.1,2.45 9.9,2.7 10.1,3 8.6,3.2 7.7,3.45 7.3,3.2',
      '.8,8.5 2.1,8.65 1.9,9.1 .6,9',
      '6.2,8.85 7.4,8.8 7.5,9.2 6.4,9.3',
    ],
    '3.1,4.4 4.4,4.75 6,4.7 7.6,8.85 5.5,8.9 4.4,5.9 2.2,8.65 .2,8.35',
    ['-1,8.65 4,8.65 4,11 -1,11', '4,9 11,9 11,11 4,11']
  ),
  CrossedLegs: M(
    [
      '1.7,.4 2.2,0 3.3,0 3.4,.75 2.7,1.05 1.8,.85',
      '4.7,3.75 5.7,3.65 5.95,4.5 4.9,4.5',
      '5.3,8.25 6.5,8.2 6.4,8.8 5.4,8.95',
      '7.7,4.25 8.4,4.35 8.35,4.9 7.9,5.15 7.5,4.8',
    ],
    '.2,5.1 1.8,3.75 4.2,3.6 4.7,3.7 4.7,4.5 6,4.5 6.1,3.5 8,4.2 7.6,5 6.4,4.7 6.6,8.25 5,8.35 5.1,5.7 1,5.7',
    ['-1,8.35 11,8.35 11,11 -1,11', '8.3,3.6 11,3.6 11,6 8.3,6']
  ),
}

/* ---------- props ---------- */
const r = (x: N, y: N, w: N, h: N, fill: S, rx = 12, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`
const c = (x: N, y: N, rad: N, fill: S, extra = '') =>
  `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" ${extra}/>`
const p = (d: S, stroke: S, w = 6, fill = 'none', extra = '') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`
const tx = (x: N, y: N, s: S, fill: S, size = 18, extra = '') =>
  `<text x="${x}" y="${y}" font-family="system-ui,Segoe UI,sans-serif" font-size="${size}" font-weight="700" fill="${fill}" ${extra}>${s}</text>`
const anim = (cls: S, delay: N, body: S) =>
  `<g class="${cls}" style="animation-delay:${delay}s">${body}</g>`
const bars = (x: N, y: N, hs: N[], w: N, t: Colors) =>
  hs
    .map((h, i) =>
      anim(
        'ss-grow',
        i * 0.15,
        r(x + i * (w + 12), y - h, w, h, i % 3 === 2 ? t.accent2 : t.accent, 5)
      )
    )
    .join('')
const lines = (x: N, y: N, ws: N[], fill: S) =>
  ws.map((w, i) => r(x, y + i * 16, w, 8, fill, 4)).join('')
const board = (x: N, y: N, w: N, h: N, t: Colors) =>
  r(x, y, w, h, t.panel, 14, `stroke="${t.text}" stroke-width="4"`)
const table = (y: N, t: Colors) =>
  r(40, y, 880, 28, t.text, 10) + r(90, y + 28, 780, 600 - y, t.soft, 0)
const laptop = (x: N, y: N, t: Colors) =>
  r(x, y - 78, 122, 78, t.text, 8) +
  c(x + 61, y - 40, 9, t.accent, 'class="ss-pulse"') +
  r(x - 14, y, 150, 10, t.text, 5)
const mug = (x: N, y: N, t: Colors) =>
  r(x, y - 30, 26, 30, t.accent2, 5) + p(`M${x + 26} ${y - 24}q14 7 0 15`, t.accent2, 5)
const plant = (x: N, y: N, t: Colors) =>
  p(`M${x} ${y - 34}q-30 -22 -24 -56q26 12 24 56q2 -50 34 -62q4 40 -34 62`, t.accent, 5, t.accent) +
  p(`M${x - 22} ${y - 36}h44l-8 36h-28z`, t.accent2, 4, t.accent2)
const bubble = (x: N, y: N, w: N, h: N, fill: S, tail: boolean) =>
  r(x, y, w, h, fill, 18) +
  p(
    tail ? `M${x + 34} ${y + h - 2}l-8 24 32 -24` : `M${x + w - 34} ${y + h - 2}l8 24 -32 -24`,
    fill,
    2,
    fill
  )
const check = (x: N, y: N, t: Pick<Colors, 'accent'>) =>
  c(x, y, 22, t.accent) + p(`M${x - 10} ${y}l7 8 13 -15`, '#fff', 5)
const spark = (x: N, y: N, s: N, fill: S) =>
  p(
    `M${x} ${y - s}q${s / 5} ${s * 0.8} ${s} ${s}q${-s * 0.8} ${s / 5} ${-s} ${s}q${-s / 5} ${-s * 0.8} ${-s} ${-s}q${s * 0.8} ${-s / 5} ${s} ${-s}z`,
    fill,
    1,
    fill
  )
const robot = (x: N, y: N, t: Colors) =>
  anim(
    'ss-float',
    0,
    p(`M${x} ${y - 92}v22`, t.text, 6) +
      c(x, y - 100, 11, t.accent2, 'class="ss-pulse"') +
      r(x - 76, y - 70, 152, 122, t.panel, 34, `stroke="${t.text}" stroke-width="6"`) +
      r(x - 54, y - 44, 108, 62, t.text, 24) +
      c(x - 24, y - 14, 11, t.accent, 'class="ss-blink"') +
      c(x + 24, y - 14, 11, t.accent, 'class="ss-blink"') +
      p(`M${x - 18} ${y + 30}q18 12 36 0`, t.text, 5) +
      r(x - 96, y - 34, 18, 48, t.accent, 8) +
      r(x + 78, y - 34, 18, 48, t.accent, 8)
  )
const flow = (d: S, t: Colors) =>
  p(d, t.accent, 5, 'none', 'stroke-dasharray="10 12" class="ss-flow"')

export const SCENES: Record<string, SceneDef> = {
  lesson: {
    group: 'Stories',
    name: 'Whiteboard lesson',
    title: 'How we build it',
    people: [
      [175, 575, 450, 'PointingFingerWB'],
      [830, 575, 390, 'CrossedLegs', 1],
    ],
    points: 3,
    script: [
      [0, 'Here is the plan.'],
      [0, 'First we listen to users.'],
      [1, 'How long will it take?'],
      [0, 'Two weeks, then we ship.'],
      [1, 'Great, count me in.'],
    ],
    back: (t: Colors) =>
      board(350, 80, 380, 300, t) +
      tx(374, 125, 'Our three steps', t.text, 26) +
      p('M374 145h250', t.accent2, 6, 'none', 'class="ss-draw"') +
      anim('ss-pt0', 0, c(390, 200 - 7, 9, t.accent) + tx(412, 200, 'Listen', t.text, 22)) +
      anim('ss-pt1', 0, c(390, 255 - 7, 9, t.accent) + tx(412, 255, 'Design', t.text, 22)) +
      anim('ss-pt2', 0, c(390, 310 - 7, 9, t.accent) + tx(412, 310, 'Ship', t.text, 22)) +
      r(775, 455, 100, 93, t.soft, 14) +
      plant(60, 575, t),
  },
  teamtalk: {
    group: 'Stories',
    name: 'Team meeting',
    title: 'Planning meeting',
    people: [
      [170, 575, 460, 'PointingFingerWB'],
      [470, 730, 420, 'RestingWB'],
      [640, 730, 420, 'CrossedArmsWB', 1],
      [800, 730, 420, 'ShirtPantsWB', 1],
    ],
    script: [
      [0, 'Sales grew this month.'],
      [2, 'What drove it?'],
      [0, 'The new landing page.'],
      [1, 'Can we test a second one?'],
      [3, 'I can build it Friday.'],
      [0, 'Done. Next topic.'],
    ],
    back: (t: Colors) =>
      board(360, 60, 380, 210, t) +
      tx(385, 98, 'This month', t.text, 20) +
      bars(390, 245, [40, 62, 55, 88, 104, 128], 38, t),
    front: (t: Colors) => table(465, t) + laptop(520, 465, t) + mug(730, 465, t),
  },
  demo: {
    group: 'Stories',
    name: 'Product demo',
    title: 'Live product demo',
    people: [
      [190, 575, 450, 'PointingFingerWB'],
      [750, 575, 420, 'CrossedArmsWB', 1],
      [865, 575, 420, 'EasingWB', 1],
    ],
    points: 3,
    script: [
      [0, 'One click creates a report.'],
      [1, 'Can I export it?'],
      [0, 'Yes, as a sheet or PDF.'],
      [2, 'That saves us hours.'],
    ],
    back: (t: Colors) =>
      board(350, 80, 330, 330, t) +
      r(350, 80, 330, 44, t.text, 14) +
      c(378, 102, 7, t.accent2) +
      c(402, 102, 7, t.accent) +
      anim('ss-pt0', 0, r(374, 146, 282, 70, t.soft, 10) + tx(394, 188, 'New report', t.text, 20)) +
      anim('ss-pt1', 0, bars(384, 360, [50, 80, 66, 110], 44, t)) +
      anim('ss-pt2', 0, r(610, 300, 56, 56, t.accent, 28) + p('M626 328l9 10 16 -18', '#fff', 7)),
  },
  onetoone: {
    group: 'Stories',
    name: 'One to one',
    title: 'Weekly check-in',
    people: [
      [260, 730, 450, 'PointingFingerWB'],
      [700, 730, 440, 'RestingWB', 1],
    ],
    script: [
      [0, 'How was your week?'],
      [1, 'Busy, but good.'],
      [0, 'Anything blocking you?'],
      [1, 'I need design feedback.'],
      [0, 'Let us do it today.'],
    ],
    back: (t: Colors) =>
      board(420, 80, 140, 150, t) +
      c(490, 140, 32, t.accent2) +
      lines(445, 190, [90, 60], t.soft) +
      plant(880, 465, t),
    front: (t: Colors) => table(465, t) + mug(380, 465, t) + mug(590, 465, t) + laptop(450, 465, t),
  },
  standup: {
    group: 'Meetings',
    name: 'Daily stand-up',
    title: 'Daily stand-up',
    script: [
      [1, 'What is left today?'],
      [0, 'Just the login page.'],
      [2, 'I will review it.'],
    ],
    people: [
      [190, 575, 430, 'CrossedArmsWB'],
      [455, 575, 450, 'PointingFingerWB'],
      [800, 575, 430, 'EasingWB', 1],
    ],
    back: (t: Colors) =>
      board(300, 70, 420, 250, t) +
      ['To do', 'Doing', 'Done']
        .map(
          (s, i) =>
            tx(325 + i * 135, 108, s, t.text) +
            [0, 1, 2]
              .slice(0, 3 - (i % 2))
              .map((j) =>
                anim(
                  'ss-pop',
                  0.2 + i * 0.2 + j * 0.15,
                  r(322 + i * 135, 124 + j * 56, 100, 44, [t.accent2, t.accent, t.soft][i], 8)
                )
              )
              .join('')
        )
        .join('') +
      plant(900, 575, t),
  },
  boardroom: {
    group: 'Meetings',
    name: 'Boardroom review',
    title: 'Quarterly review',
    script: [
      [0, 'Here is the revenue plan.'],
      [1, 'Is Q3 realistic?'],
      [0, 'Yes, with two hires.'],
    ],
    people: [
      [175, 575, 460, 'PointingFingerWB'],
      [480, 730, 420, 'RestingWB'],
      [650, 730, 420, 'CrossedArmsWB', 1],
      [800, 730, 420, 'ShirtPantsWB', 1],
    ],
    back: (t: Colors) =>
      board(330, 60, 440, 250, t) +
      tx(355, 100, 'Revenue plan', t.text, 20) +
      bars(370, 280, [60, 90, 75, 130, 115, 165], 40, t) +
      p('M375 205L470 180 560 190 660 130 735 105', t.accent2, 6, 'none', 'class="ss-draw"'),
    front: (t: Colors) => table(465, t) + laptop(520, 465, t) + mug(730, 465, t) + mug(430, 465, t),
  },
  videocall: {
    group: 'Meetings',
    name: 'Video call',
    title: 'Remote team call',
    script: [
      [0, 'Can everyone hear me?'],
      [1, 'Loud and clear.'],
      [2, 'Sharing my screen now.'],
      [3, 'Looks great.'],
    ],
    people: [
      [275, 655, 540, 'RestingWB'],
      [685, 655, 540, 'CrossedArmsWB', 1],
      [275, 885, 540, 'ShirtPantsWB'],
      [685, 885, 540, 'BlazerPantsWB', 1],
    ],
    tiles: [
      [80, 90],
      [490, 90],
      [80, 320],
      [490, 320],
    ],
    back: (t: Colors) => r(50, 65, 860, 505, t.text, 22),
    front: (t: Colors) =>
      anim(
        'ss-pop',
        0.6,
        r(380, 530, 200, 52, t.panel, 26) +
          c(425, 556, 15, t.accent) +
          c(480, 556, 15, t.accent) +
          c(535, 556, 15, '#ef4444')
      ),
  },
  handshake: {
    group: 'Corporate',
    name: 'Deal agreed',
    title: 'Partnership signed',
    people: [
      [300, 575, 450, 'RoboDanceWB'],
      [670, 575, 450, 'RoboDanceWB', 1],
    ],
    back: (t: Colors) =>
      r(150, 120, 660, 400, t.soft, 200) +
      anim(
        'ss-pop',
        0.4,
        board(420, 70, 130, 165, t) + lines(440, 100, [90, 70, 85, 60], t.soft) + check(520, 215, t)
      ) +
      spark(250, 150, 22, t.accent2) +
      spark(730, 180, 16, t.accent) +
      plant(90, 575, t) +
      plant(880, 575, t),
  },
  desk: {
    group: 'Corporate',
    name: 'Focused at work',
    title: 'Deep work block',
    people: [[455, 640, 430, 'RestingWB']],
    back: (t: Colors) =>
      r(90, 90, 230, 190, t.panel, 14) +
      p('M205 90v190M90 185h230', t.soft, 6) +
      c(150, 140, 24, t.accent2, 'class="ss-pulse"') +
      anim(
        'ss-pop',
        0.3,
        board(610, 90, 270, 170, t) +
          tx(632, 125, 'Today', t.text) +
          [0, 1, 2]
            .map(
              (i) =>
                check(650, 160 + i * 36, { accent: t.accent }).replace(/r="22"/, 'r="13"') +
                r(675, 155 + i * 36, 160 - i * 25, 10, t.soft, 5)
            )
            .join('')
      ),
    front: (t: Colors) =>
      table(450, t) + laptop(400, 450, t) + mug(580, 450, t) + plant(800, 450, t),
  },
  success: {
    group: 'Corporate',
    name: 'Team milestone',
    title: 'Goal reached',
    people: [
      [210, 575, 420, 'WalkingWB'],
      [480, 500, 400, 'PointingFingerWB'],
      [750, 575, 420, 'EasingWB', 1],
    ],
    back: (t: Colors) =>
      r(375, 500, 210, 100, t.accent, 10) +
      tx(458, 560, '1', '#fff', 44) +
      anim(
        'ss-float',
        0,
        p(
          'M285 90h110v50q0 55 -55 55t-55 -55zM285 105h-30q0 45 38 48M395 105h30q0 45 -38 48M340 195v35M305 235h70',
          t.accent2,
          10,
          t.accent2
        )
      ) +
      Array.from({ length: 22 }, (_, i) =>
        anim(
          'ss-fall',
          -i * 0.31,
          r(
            40 + ((i * 197) % 880),
            60 + ((i * 83) % 190),
            12,
            18,
            [t.accent, t.accent2, t.text][i % 3],
            3
          )
        )
      ).join(''),
  },
  launch: {
    group: 'Marketing',
    name: 'Campaign launch',
    title: 'Campaign is live',
    people: [
      [200, 575, 450, 'PointingFingerWB'],
      [760, 575, 430, 'BlazerPantsWB', 1],
    ],
    back: (t: Colors) =>
      anim(
        'ss-float',
        0,
        p('M360 270v70h40l110 55v-180l-110 55zM400 340l18 75h34l-14 -66', t.text, 8, t.accent2)
      ) +
      [0, 1, 2]
        .map((i) =>
          anim(
            'ss-pulse',
            i * 0.3,
            p(
              `M${535 + i * 30} ${255 - i * 14}q${28 + i * 8} ${50 + i * 14} 0 ${100 + i * 28}`,
              t.accent,
              8
            )
          )
        )
        .join('') +
      (
        [
          ['♥', 380, 120],
          ['@', 480, 90],
          ['#', 580, 130],
          ['★', 650, 215],
        ] as [string, number, number][]
      )
        .map(([s, x, y], i) =>
          anim(
            'ss-pop',
            0.3 + i * 0.2,
            anim(
              'ss-float',
              -i,
              c(x, y, 34, t.panel) + tx(x, y + 11, s, t.accent, 32, 'text-anchor="middle"')
            )
          )
        )
        .join(''),
  },
  analytics: {
    group: 'Marketing',
    name: 'Analytics review',
    title: 'Campaign results',
    people: [
      [165, 575, 450, 'PointingFingerWB'],
      [830, 575, 420, 'CrossedArmsWB', 1],
    ],
    back: (t: Colors) =>
      board(290, 80, 440, 340, t) +
      ['Visits', 'Leads', 'Sales']
        .map(
          (s, i) =>
            r(312 + i * 136, 100, 120, 66, t.soft, 10) +
            tx(324 + i * 136, 126, s, t.text, 15) +
            p(
              `M${324 + i * 136} 152l30 -10 26 6 34 -18`,
              [t.accent, t.accent, t.accent2][i],
              5,
              'none',
              'class="ss-draw"'
            )
        )
        .join('') +
      bars(320, 390, [70, 110, 90, 150, 130], 34, t) +
      c(640, 305, 52, 'none', `stroke="${t.soft}" stroke-width="24"`) +
      c(
        640,
        305,
        52,
        'none',
        `stroke="${t.accent2}" stroke-width="24" stroke-dasharray="210 327" transform="rotate(-90 640 305)" class="ss-draw"`
      ),
  },
  social: {
    group: 'Marketing',
    name: 'Content calendar',
    title: 'Next month, planned',
    people: [
      [190, 575, 440, 'ShirtPantsWB'],
      [860, 575, 430, 'RestingWB', 1],
    ],
    back: (t: Colors) =>
      board(300, 75, 390, 320, t) +
      tx(322, 112, 'Content calendar', t.text, 20) +
      Array.from({ length: 20 }, (_, i) =>
        r(322 + (i % 5) * 70, 130 + Math.floor(i / 5) * 62, 60, 52, t.soft, 8)
      ).join('') +
      [1, 3, 7, 10, 12, 16, 19]
        .map((i, k) =>
          anim(
            'ss-pop',
            0.2 + k * 0.18,
            r(
              328 + (i % 5) * 70,
              136 + Math.floor(i / 5) * 62,
              48,
              40,
              k % 3 ? t.accent : t.accent2,
              6
            )
          )
        )
        .join('') +
      anim(
        'ss-float',
        0,
        r(705, 110, 86, 160, t.text, 16) +
          r(713, 125, 70, 125, t.panel, 6) +
          tx(748, 200, '♥', '#ef4444', 40, 'text-anchor="middle" class="ss-pulse"')
      ),
  },
  assistant: {
    group: 'AI',
    name: 'AI assistant',
    title: 'Ask the assistant',
    people: [[190, 575, 450, 'RestingWB']],
    back: (t: Colors) =>
      robot(740, 270, t) +
      anim(
        'ss-pop',
        0.2,
        bubble(300, 90, 260, 78, t.accent, true) +
          lines(326, 112, [200, 150, 170].slice(0, 3), '#ffffff')
      ) +
      anim(
        'ss-pop',
        1,
        bubble(380, 260, 240, 90, t.panel, false) + lines(404, 282, [180, 190, 120], t.soft)
      ) +
      anim(
        'ss-pop',
        1.6,
        [0, 1, 2].map((i) => anim('ss-blink', i * 0.2, c(716 + i * 26, 370, 8, t.accent))).join('')
      ) +
      spark(870, 130, 20, t.accent2) +
      spark(620, 150, 14, t.accent),
  },
  automation: {
    group: 'AI',
    name: 'AI workflow',
    title: 'Automated pipeline',
    people: [
      [140, 575, 420, 'PointingFingerWB'],
      [850, 575, 400, 'CrossedLegs', 1],
    ],
    back: (t: Colors) =>
      flow('M300 150H420M540 150H660M720 190v80H540M420 290H300v90H420', t) +
      r(800, 455, 90, 93, t.soft, 14) +
      (
        [
          ['Input', 240, 150],
          ['Model', 480, 150],
          ['Check', 720, 150],
          ['Review', 480, 290],
          ['Publish', 480, 380],
        ] as [string, number, number][]
      )
        .map(([s, x, y], i) =>
          anim(
            'ss-pop',
            i * 0.25,
            r(
              x - 62,
              y - 36,
              124,
              72,
              i === 1 ? t.accent : t.panel,
              14,
              `stroke="${t.text}" stroke-width="4"`
            ) + tx(x, y + 7, s, i === 1 ? '#fff' : t.text, 19, 'text-anchor="middle"')
          )
        )
        .join(''),
  },
  training: {
    group: 'AI',
    name: 'Training a model',
    title: 'Model training',
    people: [
      [160, 575, 440, 'CrossedArmsWB'],
      [820, 575, 440, 'EasingWB', 1],
    ],
    back: (t: Colors) => {
      const layers = [
        [3, 330],
        [4, 440],
        [4, 550],
        [2, 650],
      ]
      const pt = layers.map(([n, x]) =>
        Array.from({ length: n }, (_, i) => [x, 220 + (i - (n - 1) / 2) * 76])
      )
      let e = '',
        n = ''
      pt.slice(1).forEach((l, i) =>
        pt[i].forEach((a) => l.forEach((b) => (e += p(`M${a}L${b}`, t.soft, 3))))
      )
      pt.forEach((l, i) =>
        l.forEach(
          (a, j) =>
            (n += anim(
              'ss-pulse',
              (i + j) * 0.2,
              c(
                a[0],
                a[1],
                20,
                i === 3 ? t.accent2 : t.accent,
                `stroke="${t.text}" stroke-width="4"`
              )
            ))
        )
      )
      return (
        e +
        n +
        board(360, 420, 250, 80, t) +
        tx(380, 450, 'Accuracy check', t.text, 16) +
        r(380, 464, 210, 14, t.soft, 7) +
        anim('ss-fill', 0, r(380, 464, 170, 14, t.accent2, 7))
      )
    },
  },
  interview: {
    group: 'Meetings',
    name: 'Job interview',
    title: 'Interview day',
    script: [
      [1, 'Tell me about yourself.'],
      [0, 'I build web apps.'],
      [1, 'Show me one.'],
    ],
    people: [
      [250, 730, 440, 'RestingWB'],
      [690, 730, 440, 'ShirtPantsWB', 1],
    ],
    back: (t: Colors) =>
      board(390, 90, 190, 240, t) +
      c(485, 150, 32, t.accent) +
      lines(420, 205, [130, 130, 100, 115, 80], t.soft) +
      anim(
        'ss-pop',
        0.6,
        bubble(180, 90, 150, 70, t.accent, false) + lines(205, 112, [100, 70], '#ffffff')
      ) +
      anim(
        'ss-pop',
        1.4,
        bubble(640, 90, 150, 70, t.panel, true) + lines(665, 112, [100, 80], t.soft)
      ),
    front: (t: Colors) => table(465, t) + laptop(560, 465, t) + mug(300, 465, t),
  },
  brainstorm: {
    group: 'Meetings',
    name: 'Brainstorming',
    title: 'Ideas on the wall',
    people: [
      [180, 575, 430, 'PointingFingerWB'],
      [470, 575, 400, 'CrossedArmsWB'],
      [790, 575, 430, 'RestingWB', 1],
    ],
    back: (t: Colors) =>
      anim(
        'ss-float',
        0,
        p(
          'M440 215q-55 -40 -40 -90q20 -55 80 -45q65 15 50 75q-10 30 -35 55v20h-55zM452 250h50M462 266h30',
          t.text,
          6,
          t.accent2
        )
      ) +
      [
        [-80, -40],
        [0, -75],
        [85, -45],
        [-95, 35],
        [100, 35],
      ]
        .map(([x, y], i) =>
          anim('ss-pulse', i * 0.25, p(`M${470 + x} ${150 + y}l${x / 5} ${y / 5}`, t.accent, 7))
        )
        .join('') +
      [
        [250, 90],
        [300, 200],
        [610, 80],
        [650, 190],
      ]
        .map(([x, y], i) =>
          anim(
            'ss-pop',
            0.3 + i * 0.25,
            r(x, y, 84, 74, i % 2 ? t.accent : t.accent2, 8) +
              lines(x + 14, y + 22, [56, 40, 48], '#ffffff')
          )
        )
        .join(''),
  },
  support: {
    group: 'Industries',
    name: 'Customer support',
    title: 'We are here to help',
    people: [
      [190, 575, 440, 'RestingWB'],
      [790, 575, 440, 'PointingFingerWB', 1],
    ],
    back: (t: Colors) =>
      anim(
        'ss-float',
        0,
        p('M420 200v-30a60 60 0 01120 0v30', t.text, 10) +
          r(404, 190, 34, 56, t.accent, 12) +
          r(522, 190, 34, 56, t.accent, 12) +
          p('M539 246q0 34 -45 34', t.text, 7) +
          c(488, 280, 10, t.text)
      ) +
      anim(
        'ss-pop',
        0.3,
        bubble(250, 90, 190, 66, t.panel, true) + tx(272, 130, 'Where is it?', t.text, 20)
      ) +
      anim(
        'ss-pop',
        1.1,
        bubble(530, 310, 220, 66, t.accent, false) + tx(552, 350, 'On its way today', '#fff', 20)
      ) +
      [0, 1, 2, 3, 4]
        .map((i) => anim('ss-pop', 1.8 + i * 0.12, spark(400 + i * 40, 440, 16, t.accent2)))
        .join(''),
  },
  shopping: {
    group: 'Industries',
    name: 'Online shopping',
    title: 'New season, in store',
    people: [
      [210, 575, 440, 'WalkingWB'],
      [780, 575, 430, 'EasingWB', 1],
    ],
    back: (t: Colors) =>
      r(360, 70, 240, 440, t.text, 34) +
      r(374, 100, 212, 390, t.panel, 12) +
      [0, 1, 2, 3]
        .map((i) =>
          anim(
            'ss-pop',
            0.2 + i * 0.2,
            r(390 + (i % 2) * 96, 118 + Math.floor(i / 2) * 120, 84, 106, t.soft, 10) +
              c(
                432 + (i % 2) * 96,
                160 + Math.floor(i / 2) * 120,
                24,
                i % 3 ? t.accent : t.accent2
              ) +
              r(402 + (i % 2) * 96, 198 + Math.floor(i / 2) * 120, 60, 10, t.text, 5)
          )
        )
        .join('') +
      anim('ss-pulse', 0, r(396, 420, 168, 48, t.accent, 24)) +
      tx(480, 451, 'Buy now', '#fff', 20, 'text-anchor="middle"') +
      anim(
        'ss-float',
        0,
        p('M622 250h90l10 100h-110zM644 250q0 -45 23 -45t23 45', t.text, 6, t.accent2)
      ),
  },
  payment: {
    group: 'Industries',
    name: 'Payment done',
    title: 'Payment received',
    people: [
      [190, 575, 440, 'PointingFingerWB'],
      [790, 575, 440, 'RoboDanceWB', 1],
    ],
    back: (t: Colors) =>
      r(320, 190, 320, 200, t.accent, 22) +
      r(320, 228, 320, 40, t.text, 0) +
      r(348, 300, 60, 42, t.accent2, 8) +
      lines(348, 355, [150], '#ffffff') +
      anim(
        'ss-pop',
        0.4,
        c(620, 190, 54, t.panel, `stroke="${t.accent}" stroke-width="8"`) +
          p('M594 190l18 20 34 -40', t.accent, 11, 'none', 'class="ss-draw"')
      ) +
      [
        [330, 110],
        [420, 80],
        [510, 130],
      ]
        .map(([x, y], i) =>
          anim(
            'ss-float',
            -i,
            c(x, y, 28, t.accent2, `stroke="${t.text}" stroke-width="4"`) +
              tx(x, y + 9, '$', t.text, 26, 'text-anchor="middle"')
          )
        )
        .join(''),
  },
  onlineclass: {
    group: 'Industries',
    name: 'Online class',
    title: 'Lesson in progress',
    people: [
      [170, 575, 440, 'PointingFingerWB'],
      [640, 575, 420, 'CrossedLegs'],
      [850, 575, 420, 'CrossedLegs', 1],
    ],
    back: (t: Colors) =>
      board(300, 80, 420, 250, t) +
      r(320, 100, 250, 170, t.soft, 10) +
      anim('ss-pulse', 0, c(445, 185, 38, t.accent)) +
      p('M434 165l32 20 -32 20z', '#fff', 4, '#fff') +
      [0, 1, 2, 3]
        .map((i) => r(590, 105 + i * 42, 110, 30, i === 1 ? t.accent2 : t.soft, 8))
        .join('') +
      r(320, 292, 380, 14, t.soft, 7) +
      anim('ss-fill', 0, r(320, 292, 240, 14, t.accent, 7)) +
      r(590, 455, 90, 93, t.soft, 14) +
      r(800, 455, 90, 93, t.soft, 14),
  },
  clinic: {
    group: 'Industries',
    name: 'Doctor visit',
    title: 'Appointment booked',
    people: [
      [220, 575, 440, 'EasingWB'],
      [820, 575, 440, 'RestingWB', 1],
    ],
    back: (t: Colors) =>
      board(340, 80, 290, 200, t) +
      p(
        'M360 190h60l18 -50 28 92 24 -62 14 20h106',
        t.accent,
        7,
        'none',
        'class="ss-flow" stroke-dasharray="60 8"'
      ) +
      tx(362, 118, 'Heart rate', t.text, 18) +
      anim(
        'ss-pulse',
        0,
        p('M456 330h46v34h34v46h-34v34h-46v-34h-34v-46h34z', t.accent2, 5, t.accent2)
      ) +
      anim(
        'ss-pop',
        0.5,
        r(645, 100, 100, 100, t.panel, 12) +
          r(645, 100, 100, 28, t.accent, 8) +
          tx(695, 178, '14', t.text, 36, 'text-anchor="middle"')
      ),
  },
  security: {
    group: 'Industries',
    name: 'Cybersecurity',
    title: 'Account protected',
    people: [
      [200, 575, 440, 'CrossedArmsWB'],
      [790, 575, 440, 'PointingFingerWB', 1],
    ],
    back: (t: Colors) =>
      anim(
        'ss-float',
        0,
        p('M480 80l140 50v100q0 110 -140 170q-140 -60 -140 -170v-100z', t.text, 8, t.accent) +
          r(440, 220, 80, 70, t.panel, 10) +
          p('M455 220v-22a25 25 0 0150 0v22', t.panel, 11) +
          c(480, 252, 9, t.text)
      ) +
      [
        [290, 130],
        [690, 170],
        [300, 360],
        [670, 380],
      ]
        .map(([x, y], i) => anim('ss-blink', i * 0.35, spark(x, y, 18, t.accent2)))
        .join('') +
      r(380, 440, 200, 40, t.panel, 20) +
      [0, 1, 2, 3, 4, 5].map((i) => c(412 + i * 28, 460, 7, t.text)).join(''),
  },
  notfound: {
    group: 'Website pages',
    name: '404 page',
    title: 'Page not found',
    people: [
      [170, 575, 430, 'RestingWB', 0, 'Concerned'],
      [800, 575, 430, 'PointingFingerWB', 1, 'Concerned'],
    ],
    back: (t: Colors) =>
      tx(480, 300, '404', t.accent, 190, 'text-anchor="middle"') +
      anim(
        'ss-float',
        0,
        c(560, 340, 52, 'none', `stroke="${t.text}" stroke-width="12"`) +
          p('M598 378l44 44', t.text, 18)
      ) +
      [
        [290, 130],
        [670, 110],
        [320, 400],
      ]
        .map(([x, y], i) => anim('ss-pulse', i * 0.4, tx(x, y, '?', t.accent2, 56)))
        .join(''),
  },
  empty: {
    group: 'Website pages',
    name: 'Empty state',
    title: 'Nothing here yet',
    people: [[250, 575, 450, 'EasingWB', 0, 'Calm']],
    back: (t: Colors) =>
      p('M500 360h260v188h-260z', t.text, 6, t.accent2) +
      p('M500 360l-60 -45 130 0 60 45zM760 360l60 -45 -130 0 -60 45z', t.text, 6, t.panel) +
      r(
        520,
        90,
        220,
        150,
        'none',
        16,
        `stroke="${t.accent}" stroke-width="5" stroke-dasharray="14 12" class="ss-flow"`
      ) +
      p('M630 135v60M600 165h60', t.accent, 8) +
      anim('ss-float', 0, spark(450, 220, 20, t.accent)),
  },
  soon: {
    group: 'Website pages',
    name: 'Coming soon',
    title: 'Launching soon',
    people: [
      [190, 575, 440, 'CrossedArmsWB'],
      [790, 575, 440, 'PointingFingerWB', 1],
    ],
    back: (t: Colors) =>
      anim(
        'ss-float',
        0,
        p('M480 70q75 60 55 190h-110q-20 -130 55 -190z', t.text, 7, t.panel) +
          c(480, 160, 24, t.accent) +
          p('M428 210l-42 66 48 -12M532 210l42 66 -48 -12', t.text, 7, t.accent2)
      ) +
      anim('ss-pulse', 0, p('M455 275q25 85 25 85t25 -85z', t.accent2, 4, t.accent2)) +
      [
        ['12', 'days'],
        ['08', 'hours'],
        ['45', 'mins'],
      ]
        .map(([n, l], i) =>
          anim(
            'ss-pop',
            0.3 + i * 0.2,
            r(342 + i * 98, 400, 82, 90, t.panel, 12) +
              tx(383 + i * 98, 448, n, t.text, 34, 'text-anchor="middle"') +
              tx(383 + i * 98, 474, l, t.accent, 15, 'text-anchor="middle"')
          )
        )
        .join(''),
  },
  welcome: {
    group: 'Website pages',
    name: 'Sign up',
    title: 'Create your account',
    people: [
      [200, 575, 440, 'RoboDanceWB'],
      [780, 575, 440, 'WalkingWB', 1],
    ],
    back: (t: Colors) =>
      board(340, 80, 280, 370, t) +
      c(480, 150, 36, t.accent) +
      c(480, 140, 13, '#ffffff') +
      p('M458 172q22 -22 44 0', '#ffffff', 9) +
      [0, 1]
        .map(
          (i) =>
            r(370, 215 + i * 62, 220, 44, t.soft, 10) +
            anim('ss-fill', i * 0.5, r(386, 233 + i * 62, 130, 8, t.text, 4))
        )
        .join('') +
      anim('ss-pulse', 0, r(370, 355, 220, 50, t.accent, 25)) +
      tx(480, 387, 'Sign up', '#fff', 20, 'text-anchor="middle"') +
      anim('ss-pop', 1.2, check(620, 80, t)),
  },
}

export const THEMES: Record<SceneTheme, Colors> = {
  light: {
    bg: '#eef3fd',
    panel: '#ffffff',
    soft: '#d8e4fb',
    accent: '#2563eb',
    accent2: '#f59e0b',
    text: '#10182b',
    ink: '#17181f',
    legs: '#2c3a5e',
  },
  dark: {
    bg: '#10172a',
    panel: '#1f2b47',
    soft: '#2a3a63',
    accent: '#5b93ff',
    accent2: '#fbbf24',
    text: '#eaf0ff',
    ink: '#08090d',
    legs: '#6678ad',
  },
}
export const SKINS = ['#ffe0c7', '#f1c27d', '#e0a070', '#c68642', '#8d5524', '#5c3a24']
export const HAIRS = ['#17181f', '#3b2418', '#7a4a21', '#c98a3c', '#a8321f', '#8b8f99']

const CSS =
  '.ss-who{animation:ss-br 3.6s ease-in-out infinite alternate}.ss-float{animation:ss-fl 3s ease-in-out infinite alternate}.ss-pop{animation:ss-po .55s cubic-bezier(.34,1.4,.64,1) both}.ss-pulse{animation:ss-pu 1.8s ease-in-out infinite alternate}.ss-blink{animation:ss-bl 1.4s ease-in-out infinite alternate}.ss-grow{animation:ss-gr .8s ease-out both;transform-box:fill-box;transform-origin:bottom}.ss-fill{animation:ss-fi 3s ease-out infinite;transform-box:fill-box;transform-origin:left}.ss-flow{animation:ss-fw 1s linear infinite}.ss-draw{animation:ss-dr 2.4s ease-out both}.ss-fall{animation:ss-fa 4s linear infinite}.ss-mouth{animation:ss-mo .24s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}@keyframes ss-mo{from{transform:scaleY(.2)}}@keyframes ss-br{to{transform:translateY(-5px)}}@keyframes ss-fl{to{transform:translateY(-12px)}}@keyframes ss-po{from{opacity:0;transform:translateY(22px)}}@keyframes ss-pu{to{opacity:.45}}@keyframes ss-bl{to{opacity:.2}}@keyframes ss-gr{from{transform:scaleY(0)}}@keyframes ss-fi{from{transform:scaleX(0)}}@keyframes ss-fw{to{stroke-dashoffset:-22}}@keyframes ss-dr{from{opacity:0}}@keyframes ss-fa{from{transform:translateY(-70px);opacity:0}15%{opacity:1}to{transform:translateY(260px);opacity:0}}@media (prefers-reduced-motion:reduce){[class^=ss-]{animation:none!important}}'

export const MAX_PEOPLE = 6
export const MAX_LINES = 8

const HEX = /^#[0-9a-f]{6}$/i
const has = (o: object, k: unknown): k is string => typeof k === 'string' && Object.hasOwn(o, k)

export const BLANK: SceneState = {
  added: 0,
  script: null,
  pace: 2.8,
  props: true,
  words: {},
  size: 'scene',
  scene: 'standup',
  shuffle: 0,
  theme: null,
  colors: {},
  title: null,
  motion: true,
  transparent: false,
  edits: [],
}

/** State as short strings for sessions and share links; '' means default. */
export function toValues(s: SceneState): Record<string, string> {
  return {
    s: s.scene === BLANK.scene ? '' : s.scene,
    n: s.shuffle ? String(s.shuffle) : '',
    th: s.theme ?? '',
    c: Object.keys(s.colors).length ? JSON.stringify(s.colors) : '',
    t: s.title ?? '',
    h: s.title === '' ? '1' : '',
    m: s.motion ? '' : '0',
    x: s.transparent ? '1' : '',
    z: s.size === 'scene' ? '' : s.size,
    p: s.edits.some(Boolean) ? JSON.stringify(s.edits) : '',
    a: s.added ? String(s.added) : '',
    l: s.script ? JSON.stringify(s.script.map((x) => [x.p, x.say])) : '',
    g: s.pace === BLANK.pace ? '' : String(s.pace),
    pr: s.props ? '' : '0',
    w: Object.keys(s.words).length ? JSON.stringify(s.words) : '',
  }
}

const parse = (s: string | null): unknown => {
  try {
    return JSON.parse(s ?? '')
  } catch {
    return null
  }
}

/** The trust boundary: links and imported files can hold anything. */
export function cleanState(get: (key: string) => string | null, parts: Parts): SceneState {
  const scene = get('s')
  const n = Number(get('n'))
  const theme = get('th')
  const colors: SceneState['colors'] = {}
  const rawColors = parse(get('c')) as Record<string, unknown> | null
  for (const k of COLOR_KEYS) {
    const v = rawColors?.[k]
    if (typeof v === 'string' && HEX.test(v)) colors[k] = v
  }
  const rawEdits = parse(get('p'))
  const edits = (Array.isArray(rawEdits) ? rawEdits.slice(0, MAX_PEOPLE) : []).map((raw) => {
    const edit: Record<string, string | boolean | number> = {}
    const e = (raw ?? {}) as Record<string, unknown>
    for (const k of PART_KEYS) if (has(parts[k], e[k])) edit[k] = e[k] as string
    for (const k of PERSON_COLORS)
      if (typeof e[k] === 'string' && HEX.test(e[k] as string)) edit[k] = e[k] as string
    if (typeof e.flip === 'boolean') edit.flip = e.flip
    if (typeof e.hidden === 'boolean') edit.hidden = e.hidden
    if (has(ACTS, e.act)) edit.act = e.act as string
    for (const [k, min, max] of [
      ['dx', -900, 900],
      ['dy', -600, 600],
      ['size', 0.5, 1.6],
    ] as const)
      if (typeof e[k] === 'number' && Number.isFinite(e[k]))
        edit[k] = Math.min(max, Math.max(min, e[k] as number))
    return edit as PersonEdit
  })
  const rawScript = parse(get('l'))
  const script = Array.isArray(rawScript)
    ? rawScript.slice(0, MAX_LINES).flatMap((row): Line[] => {
        const [p, say] = Array.isArray(row) ? row : []
        return Number.isInteger(p) && p >= 0 && p < MAX_PEOPLE && typeof say === 'string'
          ? [{ p, say: say.slice(0, 60) }]
          : []
      })
    : null
  const words: SceneState['words'] = {}
  for (const [k, v] of Object.entries((parse(get('w')) as object | null) ?? {}))
    if (/^1?\d$/.test(k) && typeof v === 'string') words[Number(k)] = v.slice(0, 30)
  const added = Number(get('a'))
  const pace = Number(get('g'))
  return {
    added: Number.isInteger(added) && added > 0 && added < MAX_PEOPLE ? added : 0,
    script,
    pace: pace >= 1.5 && pace <= 6 ? pace : BLANK.pace,
    props: get('pr') !== '0',
    words,
    scene: has(SCENES, scene) ? scene : BLANK.scene,
    shuffle: Number.isInteger(n) && n > 0 && n < 1e6 ? n : 0,
    theme: theme === 'light' || theme === 'dark' ? theme : null,
    colors,
    title: get('h') === '1' ? '' : get('t') ? get('t')!.slice(0, 42) : null,
    motion: get('m') !== '0',
    transparent: get('x') === '1',
    size: has(SIZES, get('z')) ? (get('z') as SizeKey) : 'scene',
    edits,
  }
}

const hash = (s: string) =>
  [...s].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261)
const rand = (seed: number) => () =>
  (seed = (Math.imul(seed ^ (seed >>> 15), 2246822519) + 1) >>> 0) / 4294967296
const paint = (svg: string, ink: string, fill: string) =>
  svg.replaceAll('__I', ink).replaceAll('__B', fill)

const EXTRA: Spot[] = [
  [480, 575, 420, 'ShirtPantsWB'],
  [330, 575, 420, 'EasingWB'],
  [640, 575, 420, 'CrossedArmsWB', 1],
  [420, 575, 420, 'RestingWB'],
  [560, 575, 420, 'WalkingWB', 1],
]
/** The scene's own places, then places for added people. Video call tiles are fixed. */
export const spots = (state: SceneState): Spot[] => {
  const own = SCENES[state.scene].people
  const more = SCENES[state.scene].tiles ? 0 : Math.min(state.added, MAX_PEOPLE - own.length)
  return [...own, ...EXTRA.slice(0, more)]
}

export const scriptOf = (state: SceneState): Line[] =>
  state.script ?? (SCENES[state.scene].script ?? []).map(([p, say]) => ({ p, say }))

const TEXT = /(<text[^>]*>)([^<]*)(<\/text>)/g
/** The words written in the scene's drawing, in order, so the page can offer them for editing. */
export function sceneWords(scene: string) {
  const sc = SCENES[scene]
  const art = sc.back(THEMES.light) + (sc.front?.(THEMES.light) ?? '')
  return [...art.matchAll(TEXT)].map((m) => m[2])
}

/** The people of a scene: picked from the shuffle number, then the visitor's edits. */
export function cast(state: SceneState, parts: Parts): Person[] {
  const rnd = rand(hash(state.scene + state.shuffle))
  const any = <T>(list: readonly T[]) => list[Math.floor(rnd() * list.length)]
  const hairs = Object.keys(parts.hair).filter((h) => !h.startsWith('Gray'))
  return spots(state).map(([, , , pose, flip, face], i) => ({
    dx: 0,
    dy: 0,
    size: 1,
    hidden: false,
    act: 'auto' as const,
    pose,
    flip: !!flip,
    face: face ?? any(['Smile', 'Smile', 'Calm', 'Cute']),
    hair: any(hairs),
    beard: rnd() < 0.2 ? any(['Chin', 'FullMedium', 'Goatee', 'MoustacheThin']) : 'None',
    glasses: rnd() < 0.25 ? any(['GlassRound', 'GlassRoundThick', 'GlassClubmaster']) : 'None',
    skin: any(SKINS),
    hairColor: any(HAIRS.slice(0, 5)),
    top: null,
    legs: null,
    topRole: (['accent', 'accent2', 'panel'] as const)[i % 3],
    ...state.edits[i],
  }))
}

// The raised forearm of the pointing pose, cut at the elbow. Tenths of the pose box, like MASK.
const ARM = {
  PointingFingerWB: {
    cut: '7.05,1.98 8.3,1.05 8.5,.45 9.3,.15 10.4,.4 10.5,1.9 9.4,2.2 8.2,3.1 7.08,2.78',
    elbow: [7.08, 2.38],
  },
} as const

function person(who: Person, t: Colors, id: string, parts: Parts, i: number, moves: Moves) {
  const part = parts.pose[who.pose]
  const [bx, by, bw, bh] = part.box
  const m = MASK[who.pose as keyof typeof MASK]
  const pts = (s: string) =>
    s
      .trim()
      .split(' ')
      .map((q) => q.split(',').map(Number))
      .map(([x, y]) => `${(bx + (x * bw) / 10).toFixed(0)},${(by + (y * bh) / 10).toFixed(0)}`)
      .join(' ')
  const clip = (name: string, list: string[]) =>
    `<clipPath id="${id}-${name}">${list.map((s) => `<polygon points="${pts(s)}"/>`).join('')}</clipPath>`
  const top = who.top || t[who.topRole]
  const legs = who.legs || t.legs
  // the pose is one white silhouette plus one ink drawing: recolour parts of each through the masks
  const [silhouette, drawing] = part.svg
    .replace(/^<g[^>]*>|<\/g>$/g, '')
    .match(/<path[^>]*>(<\/path>)?/g)!
  const move = part.svg.match(/^<g[^>]*>/)?.[0] || '<g>'
  const at = (name: string, path: string, fill: string) =>
    `<g clip-path="url(#${id}-${name})">${move}${paint(path, fill, fill)}</g></g>`
  const mouth = moves.mouth
    ? `<g class="ss-m${i}" opacity="0"><ellipse class="ss-mouth" cx="160" cy="230" rx="34" ry="24" fill="${t.ink}"/></g>`
    : ''
  const head = `<g transform="translate(225 0)">${paint(parts.hair[who.hair], who.hairColor, who.skin)}<g transform="translate(159 186)">${paint(parts.face[who.face], t.ink, who.skin)}${mouth}</g><g transform="translate(123 338)">${paint(parts.beard[who.beard], who.hairColor, who.skin)}</g><g transform="translate(47 241)">${paint(parts.glasses[who.glasses], t.ink, who.skin)}</g></g>`
  const defs = `${clip('s', m.skin)}${clip('l', [m.legs])}${clip('f', m.feet)}`
  const body = `${move}${paint(silhouette, t.ink, top)}</g>${at('l', silhouette, legs)}${at('f', silhouette, '#ffffff')}${at('s', silhouette, who.skin)}${move}${paint(drawing, t.ink, top)}</g>${at('l', drawing, legs)}`
  const top3 = moves.head
    ? `<g class="ss-h${i}" style="transform-origin:475px ${by + 20}px">${head}</g>`
    : head
  const arm = moves.arm ? ARM[who.pose as keyof typeof ARM] : undefined
  if (!arm) return `<defs>${defs}</defs>${body}${top3}`
  const ex = (bx + (arm.elbow[0] * bw) / 10).toFixed(0)
  const ey = (by + (arm.elbow[1] * bh) / 10).toFixed(0)
  const cut = pts(arm.cut)
  const hole = `M-2000 -2000H4000V5000H-2000ZM${cut.replaceAll(' ', 'L')}Z`
  return `<defs>${defs}<clipPath id="${id}-rest"><path clip-rule="evenodd" d="${hole}"/></clipPath><clipPath id="${id}-arm"><polygon points="${cut}"/></clipPath></defs><circle cx="${ex}" cy="${ey}" r="66" fill="${top}" stroke="${t.ink}" stroke-width="12"/><g clip-path="url(#${id}-rest)">${body}</g><g class="ss-a${i}" style="transform-origin:${ex}px ${ey}px"><g clip-path="url(#${id}-arm)">${body}</g></g>${top3}`
}

interface Moves {
  mouth: boolean
  head: boolean
  arm: boolean
}

/** What one person does over the loop: the CSS for it, and which layers need to move. */
function motion(i: number, who: Person, lines: Line[], seconds: number) {
  const mine = spansOf(lines, i)
  const spans = {
    mouth: who.act === 'talk' ? always(seconds) : who.act === 'auto' ? mine : [],
    arm:
      who.act === 'point'
        ? always(seconds)
        : who.act === 'auto'
          ? lines.length
            ? mine
            : always(seconds)
          : [],
    head:
      who.act === 'nod' || (who.act === 'auto' && lines.length > 0 && !mine.length)
        ? always(seconds)
        : who.act === 'auto' || who.act === 'talk'
          ? mine
          : [],
  }
  if (who.act === 'talk') spans.head = always(seconds)
  const nodding = who.act === 'nod' || !mine.length
  let css = ''
  if (spans.mouth.length) css += show(`ss-m${i}`, spans.mouth) + run(`ss-m${i}`, seconds)
  if (spans.head.length)
    css +=
      swing(`ss-h${i}`, spans.head, nodding && who.act !== 'talk' ? [4, 0, 3] : [-3, 2, -2]) +
      run(`ss-h${i}`, seconds)
  if (spans.arm.length)
    css += swing(`ss-a${i}`, spans.arm, [-11, 3, -8, 2]) + run(`ss-a${i}`, seconds)
  return {
    css,
    layers: { mouth: !!spans.mouth.length, head: !!spans.head.length, arm: !!spans.arm.length },
  }
}

const escape = (s: string) =>
  s.replace(/[<>&"]/g, (ch) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[ch]!)

/**
 * A standalone SVG. `pickable` marks the people so the page can select them; `frame` is the
 * script line shown when the picture is not moving.
 */
export function renderScene(
  state: SceneState,
  parts: Parts,
  siteTheme: SceneTheme,
  pickable = false,
  frame = 0
) {
  const sc = SCENES[state.scene]
  const t: Colors = { ...THEMES[state.theme ?? siteTheme], ...state.colors }
  const who = cast(state, parts)
  const places = spots(state)
  const lines = scriptOf(state).filter((l) => who[l.p] && !who[l.p].hidden && l.say.trim())
  const seconds = Math.max(6, lines.length * state.pace)
  const shown = Math.min(frame, lines.length - 1)
  let moving = ''
  const heads: [x: number, y: number][] = []
  const people = places
    .map(([x, y, h], i) => {
      if (who[i].hidden) return ''
      const s = (h * who[i].size) / 2950
      const [, by, , bh] = parts.pose[who[i].pose].box
      const px = x + who[i].dx
      const py = y + who[i].dy
      heads[i] = [px, py - (by + bh) * s]
      const act = state.motion ? motion(i, who[i], lines, seconds) : null
      if (act) moving += act.css
      const layers = act?.layers ?? { mouth: false, head: false, arm: false }
      const cls = who[i].act === 'still' ? '' : ' class="ss-who"'
      const g = `<g${cls} style="animation-delay:-${i * 1.3}s"><g transform="translate(${px} ${py}) scale(${who[i].flip ? -s : s} ${s}) translate(-470 ${-(by + bh)})">${person(who[i], t, 'ss-p' + i, parts, i, layers)}</g></g>`
      const pick = pickable ? ` data-person="${i}" style="cursor:grab"` : ''
      if (!sc.tiles) return `<g${pick}>${g}</g>`
      const [tileX, tileY] = sc.tiles[i]
      return `<g${pick}><clipPath id="ss-tile${i}"><rect x="${tileX}" y="${tileY}" width="390" height="210" rx="14"/></clipPath>${r(tileX, tileY, 390, 210, i % 2 ? t.soft : t.panel, 14)}<g clip-path="url(#ss-tile${i})">${g}</g></g>`
    })
    .join('')

  const bubbles = lines
    .map((line, i) => {
      const rows = wrap(line.say)
      const w = Math.max(90, Math.max(...rows.map((row) => row.length)) * 10.5 + 32)
      const h = rows.length * 24 + 20
      const [hx, hy] = heads[line.p]
      const tile = sc.tiles?.[line.p]
      // beside the head in a call tile, above it everywhere else
      const x = Math.min(952 - w, Math.max(8, tile ? tile[0] + 390 - w - 10 : hx - w / 2))
      const y = tile ? tile[1] + 12 : Math.max(62, hy - h - 20)
      const body =
        r(x, y, w, h, t.text, 16) +
        rows
          .map((row, k) =>
            tx(x + w / 2, y + 30 + k * 24, escape(row), t.bg, 19, 'text-anchor="middle"')
          )
          .join('')
      const tail = tile
        ? ''
        : p(
            `M${Math.min(x + w - 40, Math.max(x + 24, hx - 8))} ${y + h - 2}l8 16 12 -16`,
            t.text,
            2,
            t.text
          )
      return `<g class="ss-b${i}" opacity="${i === shown ? 1 : 0}" pointer-events="none">${body}${tail}</g>`
    })
    .join('')
  if (state.motion) {
    lines.forEach((_, i) => {
      moving +=
        show(`ss-b${i}`, [[i / lines.length, (i + 1) / lines.length]]) + run(`ss-b${i}`, seconds)
    })
    for (let i = 0; i < (sc.points ?? 0); i++)
      moving += show(`ss-pt${i}`, [[(i + 0.4) / (sc.points! + 1), 1]]) + run(`ss-pt${i}`, seconds)
  }

  let word = 0
  const retext = (art: string) =>
    art.replace(TEXT, (_, open, text, close) => {
      const own = state.words[word++]
      return open + (own === undefined ? text : escape(own)) + close
    })
  const back = retext(sc.back(t))
  const front = retext(sc.front?.(t) ?? '')

  const title = (state.title ?? sc.title).slice(0, 42)
  const { w, h } = SIZES[state.size]
  const wide = w / h > 1.6
  const vw = wide ? 600 * (w / h) : 960
  const vh = wide ? 600 : 960 / (w / h)
  const vx = (960 - vw) / 2
  const vy = (600 - vh) / 2
  const backdrop = state.transparent
    ? ''
    : r(vx, vy, vw, vh, t.bg, 0) + (sc.tiles ? '' : r(vx, 548, vw, vy + vh - 548, t.soft, 0))
  const style = state.motion ? `<style>${CSS}${moving}</style>` : ''
  // the inner svg crops people who stand behind a table, whatever the outer size
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${w}" height="${h}" role="img" aria-label="${sc.name} illustration">${style}${backdrop}<svg x="0" y="0" width="960" height="600" viewBox="0 0 960 600">${state.props ? back : ''}${people}${state.props ? front : ''}${title ? tx(40, 46, escape(title), t.text, 30) : ''}${bubbles}</svg></svg>`
}
