// Scenes with a place around them, for SaaS and five busy industries. People stand left and
// right, the subject sits in the middle, and the floor starts at y 548.

import {
  anim,
  bars,
  board,
  c,
  check,
  flow,
  laptop,
  lines,
  mug,
  p,
  plant,
  r,
  spark,
  table,
  tx,
} from './sceneProps.ts'
import type { Colors, SceneDef } from './sceneArt.ts'

const GREEN = '#2f9e6e'
const LEAF = '#46b985'
const RED = '#ef4444'
const mid = 'text-anchor="middle"'
const ink = (t: Colors) => `stroke="${t.text}" stroke-width="4"`
const each = <T>(list: T[], draw: (item: T, i: number) => string) => list.map(draw).join('')
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

/* ---------- places ---------- */

const lamp = (x: number, t: Colors) =>
  p(`M${x} 0v38`, t.text, 3) +
  p(`M${x - 28} 64q0 -28 28 -28t28 28z`, t.text, 3, t.accent2) +
  `<ellipse cx="${x}" cy="76" rx="40" ry="12" fill="${t.accent2}" opacity=".18"/>`

/** Tall windows with a city behind them. */
const office = (t: Colors) =>
  each(
    [30, 650],
    (x) =>
      r(x, 90, 280, 330, t.panel, 8) +
      each([0, 1, 2, 3, 4], (i) => {
        const h = [120, 210, 160, 250, 140][(i + x) % 5]
        return (
          r(x + 14 + i * 52, 410 - h, 42, h, t.soft, 3) +
          each(range(Math.floor(h / 42)), (j) =>
            r(x + 24 + i * 52, 424 - h + j * 38, 20, 10, t.panel, 2)
          )
        )
      }) +
      p(`M${x + 140} 90v330`, t.bg, 6) +
      r(x - 8, 420, 296, 12, t.soft, 4)
  ) +
  lamp(760, t) +
  lamp(880, t)

const ward = (t: Colors) =>
  r(0, 400, 960, 148, t.panel, 0) +
  r(0, 394, 960, 8, t.soft, 0) +
  r(36, 110, 170, 200, t.panel, 10) +
  each(
    [0, 1, 2],
    (i) =>
      r(36, 160 + i * 52, 170, 5, t.soft, 2) +
      each([0, 1, 2, 3], (j) =>
        r(
          52 + j * 38,
          128 + i * 52,
          24,
          32,
          [t.soft, t.accent, t.panel, t.accent2][(i + j) % 4],
          5,
          ink(t)
        )
      )
  ) +
  r(640, 100, 76, 76, t.panel, 38) +
  p('M678 116v44M656 138h44', RED, 13)

const racks = (t: Colors) =>
  each(
    [24, 120, 756, 852],
    (x, k) =>
      r(x, 90, 86, 458, t.text, 8) +
      each(
        range(11),
        (i) =>
          r(x + 8, 102 + i * 40, 70, 30, t.soft, 3) +
          anim(
            'ss-blink',
            ((i * 3 + k) % 7) * 0.23,
            c(x + 20, 117 + i * 40, 5, (i + k) % 5 ? LEAF : t.accent2)
          ) +
          r(x + 34, 114 + i * 40, 36, 6, t.panel, 3)
      )
  ) + p('M70 70q200 -50 410 0t410 0', t.soft, 5)

const sky = (t: Colors) =>
  anim('ss-pulse', 0, c(858, 108, 46, t.accent2)) +
  each(
    [
      [300, 118, 1],
      [640, 84, 0.8],
    ],
    ([x, y, k], i) =>
      anim(
        'ss-float',
        -i,
        `<g transform="translate(${x} ${y}) scale(${k})">${c(0, 0, 26, t.panel) + c(32, -12, 32, t.panel) + c(68, 2, 24, t.panel) + r(-6, 0, 82, 26, t.panel, 13)}</g>`
      )
  ) +
  p('M0 470q200 -130 430 -20q240 -110 530 10v90H0z', LEAF, 1, LEAF, 'opacity=".45"') +
  p('M0 520q260 -80 520 -10q220 -60 440 0v38H0z', GREEN, 1, GREEN, 'opacity=".6"')

const tree = (x: number, y: number, k: number) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${r(-6, -50, 12, 50, '#8a5a3b', 4) + c(0, -80, 40, GREEN) + c(-24, -58, 26, LEAF) + c(24, -60, 28, LEAF)}</g>`

/* ---------- things ---------- */

const monitor = (x: number, y: number, w: number, h: number, t: Colors, inside: string) =>
  r(x + w / 2 - 14, y + h, 28, 34, t.text, 0) +
  r(x + w / 2 - 60, y + h + 30, 120, 10, t.text, 5) +
  r(x, y, w, h, t.text, 14) +
  r(x + 10, y + 10, w - 20, h - 20, t.panel, 6) +
  inside

const house = (x: number, y: number, t: Colors) =>
  r(x, y, 300, 210, t.panel, 4, ink(t)) +
  p(`M${x - 26} ${y + 4}L${x + 150} ${y - 112}L${x + 326} ${y + 4}Z`, t.text, 5, t.accent) +
  r(x + 224, y - 90, 30, 56, t.text, 3) +
  r(x + 122, y + 96, 62, 114, t.accent2, 6, ink(t)) +
  c(x + 170, y + 156, 5, t.text) +
  each(
    [28, 212],
    (dx) =>
      r(x + dx, y + 44, 62, 62, t.soft, 6, ink(t)) +
      p(`M${x + dx + 31} ${y + 44}v62M${x + dx} ${y + 75}h62`, t.text, 3)
  )

const turbine = (x: number, y: number, k: number, t: Colors) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${p('M-8 250L0 0L8 250Z', t.text, 3, t.panel)}<g class="ss-spin">${c(0, 0, 108, 'none')}${each([0, 120, 240], (a) => p('M0 0q-18 -50 0 -104q14 50 0 104z', t.text, 3, t.panel, `transform="rotate(${a})"`))}</g>${c(0, 0, 10, t.accent)}</g>`

const solar = (x: number, y: number, t: Colors) =>
  p(`M${x + 40} ${y + 70}v40M${x + 140} ${y + 70}v40`, t.text, 7) +
  p(`M${x + 24} ${y}h172l-24 74H${x}z`, t.text, 4, '#1e3a8a') +
  p(`M${x + 82} ${y}l-24 74M${x + 140} ${y}l-24 74M${x + 12} ${y + 37}h172`, t.soft, 3)

const document_ = (x: number, y: number, t: Colors, title: string) =>
  board(x, y, 230, 290, t) +
  tx(x + 22, y + 40, title, t.text, 20) +
  lines(x + 22, y + 66, [180, 160, 185, 120], t.soft) +
  lines(x + 22, y + 150, [170, 185, 140], t.soft) +
  p(`M${x + 24} ${y + 252}q20 -26 34 -4t30 -8t34 4`, t.accent, 4, 'none', 'class="ss-draw"')

/* ---------- scenes ---------- */

export const INDUSTRY_SCENES: Record<string, SceneDef> = {
  roadmap: {
    group: 'SaaS',
    name: 'Roadmap planning',
    title: 'Next quarter roadmap',
    people: [
      [165, 575, 440, 'PointingFingerWB'],
      [820, 575, 430, 'CrossedArmsWB', 1],
    ],
    points: 3,
    script: [
      [0, 'Billing ships first.'],
      [1, 'What about the mobile app?'],
      [0, 'That starts in month two.'],
      [1, 'Works for me.'],
    ],
    back: (t) =>
      office(t) +
      board(290, 96, 400, 300, t) +
      tx(312, 136, 'Roadmap', t.text, 24) +
      each(
        ['Month 1', 'Month 2', 'Month 3'],
        (m, i) => tx(318 + i * 126, 172, m, t.text, 15) + p(`M${312 + i * 126} 184v190`, t.soft, 3)
      ) +
      anim('ss-pt0', 0, r(316, 202, 132, 40, t.accent, 10) + tx(332, 228, 'Billing', '#fff', 17)) +
      anim(
        'ss-pt1',
        0,
        r(408, 262, 158, 40, t.accent2, 10) + tx(424, 288, 'Mobile app', t.ink, 17)
      ) +
      anim('ss-pt2', 0, r(528, 322, 144, 40, GREEN, 10) + tx(544, 348, 'AI search', '#fff', 17)),
  },
  dashboard: {
    group: 'SaaS',
    name: 'Revenue dashboard',
    title: 'Monthly recurring revenue',
    people: [
      [160, 575, 440, 'PointingFingerWB'],
      [825, 575, 430, 'EasingWB', 1],
    ],
    script: [
      [0, 'Recurring revenue is up.'],
      [1, 'And churn?'],
      [0, 'Down since onboarding changed.'],
    ],
    back: (t) =>
      office(t) +
      monitor(
        280,
        100,
        420,
        300,
        t,
        r(302, 122, 70, 256, t.soft, 8) +
          each(range(5), (i) => r(314, 140 + i * 34, 46, 10, i ? t.panel : t.accent, 5)) +
          each(
            ['MRR', 'Users', 'Churn'],
            (s, i) =>
              r(386 + i * 100, 122, 90, 56, t.soft, 8) +
              tx(396 + i * 100, 144, s, t.text, 13) +
              anim(
                'ss-grow',
                i * 0.2,
                r(396 + i * 100, 156, [70, 52, 24][i], 10, i === 2 ? t.accent2 : t.accent, 5)
              )
          ) +
          p('M392 340l50 -34 44 12 52 -58 46 20 70 -76', t.accent, 6, 'none', 'class="ss-draw"') +
          p('M392 350h270', t.soft, 4)
      ),
  },
  pricing: {
    group: 'SaaS',
    name: 'Pricing review',
    title: 'Choose a plan',
    people: [
      [150, 575, 430, 'RestingWB'],
      [830, 575, 440, 'PointingFingerWB', 1],
    ],
    script: [
      [1, 'Most teams pick the middle plan.'],
      [0, 'Can we change later?'],
      [1, 'Any time.'],
    ],
    back: (t) =>
      office(t) +
      each(['Free', 'Team', 'Scale'], (name, i) => {
        const x = 282 + i * 140
        const y = i === 1 ? 110 : 140
        return anim(
          'ss-pop',
          i * 0.25,
          r(x, y, 126, i === 1 ? 300 : 260, i === 1 ? t.accent : t.panel, 16, ink(t)) +
            tx(x + 63, y + 40, name, i === 1 ? '#fff' : t.text, 22, mid) +
            each(
              range(4),
              (j) =>
                c(x + 24, y + 82 + j * 36, 8, t.accent2) +
                r(x + 40, y + 77 + j * 36, 64, 10, i === 1 ? '#ffffff' : t.soft, 5)
            ) +
            r(x + 20, y + (i === 1 ? 244 : 214), 86, 34, i === 1 ? t.accent2 : t.accent, 17)
        )
      }),
  },
  wardround: {
    group: 'Healthcare',
    name: 'Ward round',
    title: 'Morning ward round',
    people: [
      [150, 575, 440, 'PointingFingerWB'],
      [850, 575, 430, 'CrossedArmsWB', 1],
    ],
    script: [
      [0, 'Heart rate is steady.'],
      [1, 'Can the patient go home?'],
      [0, 'Tomorrow, after one test.'],
    ],
    back: (t) =>
      ward(t) +
      monitor(
        372,
        110,
        230,
        160,
        t,
        tx(392, 142, 'Heart rate', t.text, 15) +
          p(
            'M392 200h40l12 -34 18 62 16 -40 10 12h92',
            GREEN,
            6,
            'none',
            'class="ss-flow" stroke-dasharray="60 8"'
          )
      ) +
      r(300, 380, 22, 168, t.text, 8) +
      r(680, 430, 18, 118, t.text, 8) +
      r(316, 456, 372, 34, t.panel, 10, ink(t)) +
      r(330, 428, 90, 34, t.panel, 16, ink(t)) +
      p('M420 458q60 -34 130 -10h138v10z', t.accent, 4, t.accent) +
      p('M744 200v348M724 548h40M744 200h-18', t.text, 6) +
      r(708, 205, 34, 56, t.soft, 8, ink(t)) +
      anim('ss-blink', 0, c(725, 282, 5, t.accent)),
  },
  telehealth: {
    group: 'Healthcare',
    name: 'Online consultation',
    title: 'Your doctor, online',
    people: [[200, 575, 450, 'RestingWB']],
    script: [
      [0, 'I have had a cough all week.'],
      [0, 'Can I book a test?'],
    ],
    back: (t) =>
      ward(t) +
      monitor(
        380,
        90,
        400,
        300,
        t,
        r(402, 112, 356, 200, t.soft, 10) +
          c(580, 178, 42, '#e0a070') +
          p('M512 312q4 -86 68 -86t68 86z', t.panel, 5, t.panel) +
          p('M556 236q0 40 26 40t24 -34', t.text, 5) +
          c(606, 242, 8, t.accent) +
          r(662, 126, 80, 52, t.text, 8) +
          each([0, 1, 2], (i) => c(530 + i * 50, 348, 18, i === 2 ? RED : t.accent))
      ) +
      anim(
        'ss-pop',
        0.6,
        r(790, 120, 130, 130, t.panel, 14, ink(t)) +
          r(790, 120, 130, 34, t.accent, 10) +
          tx(855, 214, '14', t.text, 44, mid)
      ),
  },
  pharmacy: {
    group: 'Healthcare',
    name: 'Pharmacy counter',
    title: 'Pick up your medicine',
    people: [
      [300, 640, 440, 'RestingWB'],
      [720, 640, 440, 'ShirtPantsWB', 1],
    ],
    script: [
      [0, 'One tablet after dinner.'],
      [1, 'For how many days?'],
      [0, 'Five days.'],
    ],
    back: (t) =>
      r(60, 80, 840, 300, t.panel, 14) +
      each(
        [0, 1, 2],
        (row) =>
          r(60, 160 + row * 92, 840, 10, t.soft, 3) +
          each(range(15), (i) => {
            const h = 38 + ((i * 7 + row * 3) % 4) * 9
            return (
              r(
                80 + i * 55,
                160 + row * 92 - h,
                38,
                h,
                [t.accent, t.soft, t.accent2, GREEN][(i + row) % 4],
                6
              ) + r(86 + i * 55, 160 + row * 92 - h / 2 - 6, 26, 12, '#ffffff', 3)
            )
          })
      ),
    front: (t) =>
      r(70, 440, 820, 24, t.text, 8) +
      r(100, 464, 760, 136, t.soft, 0) +
      p('M468 490h24v24h24v24h-24v24h-24v-24h-24v-24h24z', GREEN, 2, GREEN) +
      anim(
        'ss-float',
        0,
        r(440, 392, 80, 48, t.panel, 8, ink(t)) + r(454, 410, 52, 10, t.accent, 5)
      ),
  },
  mobilebank: {
    group: 'Fintech',
    name: 'Mobile banking',
    title: 'Money in your pocket',
    people: [
      [180, 575, 440, 'PointingFingerWB'],
      [800, 575, 430, 'EasingWB', 1],
    ],
    script: [
      [0, 'Send money in two taps.'],
      [1, 'Is there a fee?'],
      [0, 'Not between our users.'],
    ],
    back: (t) =>
      office(t) +
      r(365, 76, 230, 440, t.text, 36) +
      r(377, 90, 206, 412, t.panel, 26) +
      r(444, 96, 72, 18, t.text, 9) +
      r(392, 130, 176, 100, t.accent, 16) +
      tx(408, 162, 'Balance', '#fff', 15) +
      tx(408, 204, '$ 4,250', '#fff', 32) +
      each([0, 1, 2], (i) =>
        anim(
          'ss-pop',
          0.4 + i * 0.3,
          c(412, 272 + i * 56, 19, [t.accent2, GREEN, t.soft][i]) +
            r(442, 262 + i * 56, 80, 9, t.text, 4) +
            r(442, 278 + i * 56, 52, 8, t.soft, 4) +
            r(534, 266 + i * 56, 34, 12, i === 1 ? GREEN : t.soft, 6)
        )
      ) +
      anim('ss-pulse', 0, r(400, 446, 160, 40, t.accent, 20)) +
      tx(480, 473, 'Send', '#fff', 19, mid),
  },
  trading: {
    group: 'Fintech',
    name: 'Trading desk',
    title: 'Market watch',
    people: [
      [150, 700, 450, 'PointingFingerWB'],
      [815, 700, 440, 'RestingWB', 1],
    ],
    script: [
      [0, 'The index opened higher.'],
      [1, 'Any news behind it?'],
      [0, 'Results came out last night.'],
    ],
    back: (t) =>
      office(t) +
      each(
        [
          [270, 100],
          [490, 100],
        ],
        ([x, y], k) =>
          monitor(
            x,
            y,
            200,
            150,
            t,
            each(range(8), (i) => {
              const mid_ = y + 108 - i * 8 - ((i * 5 + k * 3) % 4) * 9
              const up = (i + k) % 3 !== 0
              return anim(
                'ss-grow',
                i * 0.12,
                p(`M${x + 28 + i * 21} ${mid_ - 24}v48`, up ? GREEN : RED, 3) +
                  r(x + 22 + i * 21, mid_ - 12, 12, 24, up ? GREEN : RED, 2)
              )
            })
          )
      ) +
      r(300, 306, 360, 40, t.text, 10) +
      anim(
        'ss-pulse',
        0,
        each(['▲ 1.2%', '▼ 0.4%', '▲ 2.1%'], (s, i) =>
          tx(350 + i * 130, 332, s, i === 1 ? RED : LEAF, 17, mid)
        )
      ),
    front: (t) => table(465, t) + laptop(410, 465, t) + mug(600, 465, t) + plant(320, 465, t),
  },
  loan: {
    group: 'Fintech',
    name: 'Loan approved',
    title: 'Approved in a day',
    people: [
      [190, 575, 440, 'CrossedArmsWB'],
      [790, 575, 440, 'RoboDanceWB', 1],
    ],
    script: [
      [0, 'Your application is approved.'],
      [1, 'That was fast!'],
    ],
    back: (t) =>
      office(t) +
      document_(365, 110, t, 'Loan offer') +
      anim(
        'ss-pop',
        0.7,
        r(478, 320, 150, 52, GREEN, 10, 'transform="rotate(-10 553 346)"') +
          tx(553, 354, 'APPROVED', '#fff', 20, `${mid} transform="rotate(-10 553 346)"`)
      ),
  },
  soc: {
    group: 'Cybersecurity',
    name: 'Security operations',
    title: 'Threat monitoring',
    people: [
      [265, 700, 440, 'PointingFingerWB'],
      [690, 700, 440, 'CrossedArmsWB', 1],
    ],
    script: [
      [0, 'One login looks unusual.'],
      [1, 'From where?'],
      [0, 'A new country. Blocking it.'],
    ],
    back: (t) =>
      racks(t) +
      board(245, 90, 470, 280, t) +
      each(range(70), (i) =>
        c(272 + (i % 14) * 32, 150 + Math.floor(i / 14) * 36, (i * 7) % 5 ? 4 : 7, t.soft)
      ) +
      tx(268, 124, 'Live sign-ins', t.text, 18) +
      flow('M336 186Q440 120 528 222M528 222Q590 150 656 258', t) +
      c(336, 186, 9, GREEN) +
      c(528, 222, 9, GREEN) +
      anim('ss-pulse', 0, c(656, 258, 24, RED, 'opacity=".4"')) +
      c(656, 258, 10, RED) +
      anim(
        'ss-pop',
        0.8,
        r(400, 310, 156, 40, RED, 20) + tx(478, 336, 'Alert: blocked', '#fff', 15, mid)
      ),
    front: (t) => table(470, t) + laptop(420, 470, t) + mug(560, 470, t),
  },
  phishing: {
    group: 'Cybersecurity',
    name: 'Phishing training',
    title: 'Check before you click',
    people: [
      [160, 575, 440, 'PointingFingerWB'],
      [830, 575, 430, 'RestingWB', 1, 'Concerned'],
    ],
    points: 3,
    script: [
      [0, 'Look at the sender first.'],
      [1, 'The spelling is odd.'],
      [0, 'And never share a code.'],
    ],
    back: (t) =>
      board(285, 96, 420, 310, t) +
      r(285, 96, 420, 48, t.text, 14) +
      tx(305, 128, 'You won a prize!', t.bg, 18) +
      lines(310, 170, [300, 340, 260], t.soft) +
      r(310, 232, 170, 42, t.accent, 21) +
      tx(395, 259, 'Claim now', '#fff', 17, mid) +
      each(['Strange sender', 'Odd spelling', 'Urgent link'], (s, i) =>
        anim(
          `ss-pt${i}`,
          0,
          c(318, 308 + i * 32, 10, RED) +
            tx(318, 313 + i * 32, '!', '#fff', 13, mid) +
            tx(340, 314 + i * 32, s, t.text, 17)
        )
      ) +
      anim('ss-float', 0, p('M660 40v120q0 34 -28 34t-24 -30l16 12', t.accent2, 9)),
  },
  serverroom: {
    group: 'Cybersecurity',
    name: 'Server room check',
    title: 'All systems healthy',
    people: [
      [330, 575, 430, 'EasingWB'],
      [640, 575, 430, 'BlazerPantsWB', 1],
    ],
    script: [
      [0, 'Backups ran last night.'],
      [1, 'Did we test a restore?'],
      [0, 'Yes, it took nine minutes.'],
    ],
    back: (t) =>
      racks(t) +
      anim(
        'ss-float',
        0,
        p('M480 96l70 26v52q0 56 -70 84q-70 -28 -70 -84v-52z', t.text, 6, GREEN) +
          p('M450 172l22 24 40 -46', '#fff', 11)
      ),
  },
  viewing: {
    group: 'Real estate',
    name: 'House viewing',
    title: 'Open house today',
    people: [
      [160, 575, 440, 'PointingFingerWB'],
      [820, 575, 430, 'EasingWB', 1],
    ],
    script: [
      [0, 'Three bedrooms and a garden.'],
      [1, 'How old is the roof?'],
      [0, 'Replaced two years ago.'],
    ],
    back: (t) =>
      sky(t) +
      house(330, 300, t) +
      tree(300, 548, 1.1) +
      tree(690, 548, 0.9) +
      p('M440 548q10 -22 12 -38h62q4 18 22 38z', t.soft, 2, t.soft),
  },
  floorplan: {
    group: 'Real estate',
    name: 'Floor plan review',
    title: 'Your new layout',
    people: [
      [160, 575, 440, 'PointingFingerWB'],
      [820, 575, 430, 'CrossedArmsWB', 1],
    ],
    script: [
      [0, 'The kitchen opens to the hall.'],
      [1, 'Can we move this wall?'],
      [0, 'Yes, it carries no weight.'],
    ],
    back: (t) =>
      office(t) +
      board(280, 96, 410, 320, t) +
      p(
        'M310 128h350v256H310zM450 128v96M450 276v108M450 224h-60M560 128v150h100M560 330v54',
        t.text,
        7
      ) +
      p('M390 224q0 -50 60 -50M560 278q-52 0 -52 52', t.accent, 3) +
      tx(380, 180, 'Bedroom', t.text, 15, mid) +
      tx(380, 320, 'Living', t.text, 15, mid) +
      tx(505, 200, 'Bath', t.text, 15, mid) +
      tx(610, 210, 'Kitchen', t.text, 15, mid) +
      anim('ss-pulse', 0, r(456, 232, 98, 40, t.accent2, 6, 'opacity=".55"')),
  },
  keys: {
    group: 'Real estate',
    name: 'Handing over keys',
    title: 'Welcome home',
    people: [
      [210, 575, 440, 'RoboDanceWB'],
      [760, 575, 440, 'WalkingWB', 1],
    ],
    script: [
      [0, 'Here are your keys.'],
      [1, 'We cannot wait to move in.'],
    ],
    back: (t) =>
      sky(t) +
      house(340, 310, t) +
      anim(
        'ss-float',
        0,
        c(452, 190, 30, 'none', `stroke="${t.accent2}" stroke-width="14"`) +
          p('M482 190h82M538 190v26M562 190v20', t.accent2, 14)
      ) +
      anim(
        'ss-pop',
        0.5,
        p('M322 548V440', t.text, 7) +
          r(280, 420, 90, 52, RED, 8) +
          tx(325, 454, 'SOLD', '#fff', 22, mid)
      ),
  },
  solarfarm: {
    group: 'Climate and energy',
    name: 'Solar farm',
    title: 'Power from the sun',
    people: [
      [150, 575, 440, 'PointingFingerWB'],
      [840, 575, 430, 'CrossedArmsWB', 1],
    ],
    script: [
      [0, 'These panels power the plant.'],
      [1, 'Even on cloudy days?'],
      [0, 'Less, so we store the extra.'],
    ],
    back: (t) =>
      sky(t) +
      each(
        [
          [250, 300],
          [470, 300],
        ],
        ([x, y]) => solar(x, y, t)
      ) +
      each(
        [
          [230, 420],
          [450, 420],
        ],
        ([x, y]) => solar(x, y, t)
      ) +
      anim(
        'ss-pop',
        0.6,
        r(668, 390, 66, 120, t.panel, 10, ink(t)) +
          r(688, 378, 26, 12, t.text, 3) +
          anim('ss-fill', 0, r(678, 470, 46, 30, GREEN, 4)) +
          r(678, 436, 46, 28, GREEN, 4)
      ),
  },
  wind: {
    group: 'Climate and energy',
    name: 'Wind energy',
    title: 'Clean energy site',
    people: [
      [150, 575, 430, 'EasingWB'],
      [830, 575, 440, 'PointingFingerWB', 1],
    ],
    script: [
      [1, 'Output is high this week.'],
      [0, 'How many homes is that?'],
      [1, 'I will put it in the report.'],
    ],
    back: (t) =>
      sky(t) +
      turbine(330, 230, 1.15, t) +
      turbine(500, 180, 1.4, t) +
      turbine(660, 265, 0.95, t) +
      tree(250, 548, 0.7) +
      tree(742, 548, 0.8),
  },
  evcharge: {
    group: 'Climate and energy',
    name: 'EV charging',
    title: 'Charged and ready',
    people: [
      [150, 575, 440, 'RestingWB'],
      [850, 575, 430, 'EasingWB', 1],
    ],
    script: [
      [0, 'Twenty minutes to eighty percent.'],
      [1, 'Time for a coffee.'],
    ],
    back: (t) =>
      sky(t) +
      r(690, 310, 74, 238, t.panel, 14, ink(t)) +
      r(704, 330, 46, 54, t.text, 6) +
      anim('ss-blink', 0, p('M732 340l-14 20h12l-8 18', LEAF, 5)) +
      p('M690 420q-60 6 -50 60q4 26 -30 24', t.text, 7) +
      p(
        'M270 508v-54q0 -14 20 -20l56 -12l48 -62q8 -10 24 -10h92q16 0 28 12l54 60l34 10q16 6 16 22v54z',
        t.text,
        6,
        t.accent
      ) +
      p('M366 418l38 -50h62v50zM482 368h30l44 50h-74z', t.text, 4, t.soft) +
      each([350, 560], (x) => c(x, 508, 40, t.text) + c(x, 508, 17, t.panel)) +
      anim(
        'ss-pop',
        0.7,
        r(420, 270, 130, 48, GREEN, 24) + tx(485, 302, '⚡ 80%', '#fff', 22, mid)
      ) +
      check(600, 296, t) +
      spark(250, 330, 14, t.accent2),
  },
}
