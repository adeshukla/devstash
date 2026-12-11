// The device mockups tab: a screenshot inside a browser, laptop, phone or tablet. The picture
// itself stays on the visitor's device and is never part of a share link or a saved session.

import {
  BASE,
  bool,
  cleanBase,
  clip,
  key,
  num,
  readRaw,
  rect,
  str,
  svgDoc,
  text,
  type BaseArt,
} from './artShared.ts'
import type { Colors } from './sceneArt.ts'

export const DEVICES = {
  browser: 'Browser window',
  laptop: 'Laptop',
  phone: 'Phone',
  tablet: 'Tablet',
  duo: 'Laptop and phone',
} as const
export const FRAMES = { dark: 'Dark', light: 'Silver', accent: 'Main colour' } as const

export interface MockState extends BaseArt {
  device: keyof typeof DEVICES
  frame: keyof typeof FRAMES
  url: string
  scroll: boolean
  seconds: number
  zoom: number
}

export const MOCK_BLANK: MockState = {
  ...BASE,
  title: 'Your product',
  subtitle: '',
  device: 'browser',
  frame: 'dark',
  url: 'yoursite.com',
  scroll: true,
  seconds: 10,
  zoom: 1,
}

export const MOCK_PRESETS: Record<string, Partial<MockState>> = {
  'Website launch': {},
  'Laptop and phone': { device: 'duo', title: 'Works on every screen' },
  'Mobile app': { device: 'phone', title: 'Now on mobile' },
  'Tablet view': { device: 'tablet', frame: 'light', title: 'Made for tablets' },
}

export function cleanMock(json: string | null): MockState {
  const raw = readRaw(json)
  if (!json) return MOCK_BLANK
  return {
    ...cleanBase(raw, MOCK_BLANK),
    device: key(raw.device, DEVICES, MOCK_BLANK.device),
    frame: key(raw.frame, FRAMES, MOCK_BLANK.frame),
    url: str(raw.url, MOCK_BLANK.url, 40),
    scroll: bool(raw.scroll, true),
    seconds: num(raw.seconds, 10, 4, 30),
    zoom: num(raw.zoom, 1, 0.6, 1.15),
  }
}

export interface Shot {
  /** a data:image/... URL made from the visitor's own file */
  src: string
  width: number
  height: number
}

/** A made-up page, long enough to scroll, drawn when there is no screenshot yet. */
function samplePage(x: number, y: number, w: number, t: Colors) {
  const u = w / 100
  const block = (px: number, py: number, pw: number, ph: number, fill: string, rx = 1) =>
    rect(x + px * u, y + py * u, pw * u, ph * u, fill, rx * u)
  return (
    block(0, 0, 100, 190, t.panel, 0) +
    block(6, 5, 14, 3, t.accent) +
    block(70, 5, 24, 3, t.soft) +
    block(6, 16, 52, 7, t.text) +
    block(6, 26, 40, 7, t.text) +
    block(6, 37, 20, 7, t.accent, 3.5) +
    block(64, 14, 30, 34, t.soft, 3) +
    [0, 1, 2]
      .map(
        (i) =>
          block(6 + i * 31, 60, 26, 30, t.soft, 3) +
          block(10 + i * 31, 65, 8, 8, i === 1 ? t.accent2 : t.accent, 4)
      )
      .join('') +
    block(6, 100, 88, 36, t.accent, 3) +
    block(24, 110, 52, 6, t.panel) +
    block(38, 122, 24, 7, t.accent2, 3.5) +
    [0, 1].map((i) => block(6 + i * 45, 146, 43, 26, t.soft, 3)).join('') +
    block(6, 180, 60, 3, t.soft)
  )
}

export function renderMock(
  s: MockState,
  t: Colors,
  shot: Shot | null,
  phoneShot: Shot | null = null
) {
  const body = { dark: '#1b1d24', light: '#c9ced8', accent: t.accent }[s.frame]
  let css = ''
  let n = 0

  /** The visible screen: the screenshot (or sample page), scrolling if it is taller. */
  function screen(x: number, y: number, w: number, h: number, rx: number, own: Shot | null) {
    const id = `ia-screen${n++}`
    const tall = own ? (w * own.height) / own.width : w * 1.9
    const move = Math.max(0, tall - h)
    const scrolling = s.motion && s.scroll && move > 4
    if (scrolling)
      css += `.${id}{animation:${id} ${s.seconds}s ease-in-out ${s.loop ? 'infinite' : '1'}}@keyframes ${id}{0%,10%{transform:translateY(0)}45%,60%{transform:translateY(-${move.toFixed(0)}px)}95%,100%{transform:translateY(0)}}`
    const picture = own
      ? `<image href="${own.src}" x="${x}" y="${y}" width="${w}" height="${Math.max(tall, h).toFixed(0)}" preserveAspectRatio="xMidYMin ${tall >= h ? 'meet' : 'slice'}"/>`
      : samplePage(x, y, w, t)
    return `<clipPath id="${id}-clip">${rect(x, y, w, h, '#000', rx)}</clipPath>${rect(x, y, w, h, t.panel, rx)}<g clip-path="url(#${id}-clip)"><g${scrolling ? ` class="${id}"` : ''}>${picture}</g></g>`
  }

  const address = (x: number, y: number, w: number) =>
    rect(x, y, w, 22, '#ffffff', 11) +
    text(x + w / 2, y + 16, clip(s.url, 34), '#3a4152', 13, 'middle', 400)

  const browser = () =>
    rect(150, 120, 660, 450, body, 16) +
    ['#ff5f57', '#febc2e', '#28c840']
      .map((c, i) => `<circle cx="${176 + i * 20}" cy="141" r="6" fill="${c}"/>`)
      .join('') +
    address(300, 130, 360) +
    screen(156, 162, 648, 402, 10, shot)

  const laptop = () =>
    rect(190, 118, 580, 384, body, 20) +
    screen(204, 132, 552, 345, 6, shot) +
    `<path d="M130 502H830L848 530Q850 546 826 546H134Q110 546 112 530Z" fill="${body}"/>` +
    rect(420, 502, 120, 10, '#00000040', 5)

  const phone = (x: number, y: number, k: number, own: Shot | null) =>
    rect(x, y, 226 * k, 464 * k, body, 38 * k) +
    screen(x + 9 * k, y + 9 * k, 208 * k, 446 * k, 30 * k, own) +
    rect(x + 76 * k, y + 17 * k, 74 * k, 20 * k, '#0b0c10', 10 * k)

  const art = {
    browser,
    laptop,
    phone: () => phone(367, 112, 1, shot),
    tablet: () => rect(300, 108, 360, 470, body, 28) + screen(314, 122, 332, 442, 16, shot),
    duo: () =>
      `<g transform="translate(-56 0)">${laptop()}</g>` + phone(716, 238, 0.72, phoneShot ?? shot),
  }[s.device]()

  const scaled = `<g transform="translate(480 345) scale(${s.zoom}) translate(-480 -345)">${art}</g>`
  // the headline is drawn after the device, so a large device never hides it
  const doc = svgDoc(s, t, `${DEVICES[s.device]} mockup`, '', css)
  const head = doc.indexOf('<text')
  const end = doc.lastIndexOf('</svg>')
  return head < 0
    ? doc.slice(0, end) + scaled + '</svg>'
    : doc.slice(0, head) + scaled + doc.slice(head, end) + '</svg>'
}
