// The tech covers tab: the site's own card artwork, chosen and recoloured by the visitor.
// The drawings live in components/illustrations/CategoryIllustration; this file only names them.

import type { Scene } from '@/components/illustrations/CategoryIllustration'
import { SIZES, type SceneTheme, type SizeKey } from './sceneArt.ts'

// Left out: 'performance' draws almost nothing on its own, 'devstash-stack' carries our domain.
export type CoverKey = Exclude<Scene, 'performance' | 'devstash-stack'>

export const COVERS: Record<CoverKey, [group: string, name: string]> = {
  frontend: ['Code', 'Browser window'],
  devtools: ['Code', 'Terminal'],
  'editor-split': ['Code', 'Two editors'],
  'app-router-tree': ['Code', 'Folder routes'],
  'agent-router': ['Code', 'Route tree'],
  'compiler-atom': ['Code', 'Compiler'],
  'suspense-boundary': ['Code', 'Boundary check'],
  'promise-params': ['Code', 'Async params'],
  'class-debug': ['Code', 'CSS debugging'],
  'css-tokens': ['Code', 'Design tokens'],
  'test-shield': ['Code', 'Tested code'],
  'open-source': ['Code', 'Git branches'],
  clone: ['Code', 'Cloned app'],
  'ai-workflows': ['AI and automation', 'Node network'],
  automation: ['AI and automation', 'Gears'],
  assistant: ['AI and automation', 'Coding assistant'],
  'agent-browser': ['AI and automation', 'Browser agent'],
  'local-chip': ['AI and automation', 'Local model'],
  'protocol-plug': ['AI and automation', 'Connector'],
  'prompt-chain': ['AI and automation', 'Prompt chain'],
  'sheet-to-inbox': ['AI and automation', 'Sheet to email'],
  decision: ['AI and automation', 'Automate or not'],
  trust: ['AI and automation', 'AI trust'],
  mainstream: ['AI and automation', 'Consumer AI'],
  design: ['Design and web', 'Design board'],
  shapes: ['Design and web', 'Shapes'],
  'svg-canvas': ['Design and web', 'Vector curve'],
  'easing-curve': ['Design and web', 'Easing curve'],
  'motion-timeline': ['Design and web', 'Motion timeline'],
  'component-parts': ['Design and web', 'Component settings'],
  accessibility: ['Design and web', 'Accessibility'],
  architecture: ['Design and web', 'Architecture'],
  'social-card': ['Design and web', 'Social card'],
  'asset-shrink': ['Design and web', 'File compression'],
  megaphone: ['Marketing and SEO', 'Announcement'],
  link: ['Marketing and SEO', 'Campaign link'],
  'naming-rules': ['Marketing and SEO', 'Naming rules'],
  'split-rows': ['Marketing and SEO', 'Merged campaigns'],
  'ads-checklist': ['Marketing and SEO', 'Ads checklist'],
  'qr-static': ['Marketing and SEO', 'QR code'],
  'web-vitals-trio': ['Marketing and SEO', 'Web vitals'],
  'slow-phone': ['Marketing and SEO', 'Slow phone'],
  'template-vs-custom': ['Marketing and SEO', 'Template or custom'],
  tutorials: ['Work and learning', 'Open book'],
  career: ['Work and learning', 'Rocket'],
  calendar: ['Work and learning', 'Calendar'],
  'recall-cards': ['Work and learning', 'Flashcards'],
  'solo-hats': ['Work and learning', 'Many roles'],
  house: ['Work and learning', 'House'],
}

export const COVER_COLORS = ['bg', 'panel', 'accent', 'second', 'good', 'text'] as const
export type CoverColor = (typeof COVER_COLORS)[number]

export const COVER_THEMES: Record<SceneTheme, Record<CoverColor, string>> = {
  dark: {
    bg: '#0b0f19',
    panel: '#161f2e',
    accent: '#3b82f6',
    second: '#8b5cf6',
    good: '#10b981',
    text: '#f3f4f6',
  },
  light: {
    bg: '#ffffff',
    panel: '#eef1f6',
    accent: '#2563eb',
    second: '#5b21b6',
    good: '#047857',
    text: '#0f172a',
  },
}

/** The colours as the site's own tokens, so the artwork picks them up unchanged. */
export function coverVars(theme: SceneTheme, c: Record<CoverColor, string>) {
  const dark = theme === 'dark'
  return {
    '--color-ds-bg': c.bg,
    '--color-ds-surface': dark ? '#111827' : '#f1f5f9',
    '--color-ds-surface2': c.panel,
    '--color-ds-accent': c.accent,
    '--color-ds-accent-strong': c.accent,
    '--color-ds-purple': c.second,
    '--color-ds-success': c.good,
    '--color-ds-warning': '#f59e0b',
    '--color-ds-error': dark ? '#ef4444' : '#dc2626',
    '--color-ds-text': c.text,
    '--color-ds-muted': dark ? '#9ca3af' : '#586375',
    '--color-ds-border': dark ? '#1f2937' : '#cbd5e1',
    '--color-ds-border2': dark ? '#2a3649' : '#94a3b8',
  }
}

export const PATTERNS = {
  none: 'Plain',
  dots: 'Dots',
  grid: 'Grid',
  stripes: 'Stripes',
  rings: 'Rings',
} as const
export type Pattern = keyof typeof PATTERNS

/** Everything a visitor can change about the layout; saved together under one key. */
export interface CoverLayout {
  scale: number
  x: number
  y: number
  titleScale: number
  titleTop: boolean
  subtitle: string
  pattern: Pattern
  speed: number
  /** replaced words in the drawing, by position */
  words: Record<number, string>
}

export const LAYOUT: CoverLayout = {
  scale: 1,
  x: 0,
  y: 0,
  titleScale: 1,
  titleTop: false,
  subtitle: '',
  pattern: 'none',
  speed: 1,
  words: {},
}

export interface CoverState extends CoverLayout {
  art: CoverKey
  theme: SceneTheme | null
  colors: Partial<Record<CoverColor, string>>
  title: string
  size: SizeKey
  motion: boolean
}

export const COVER_BLANK: CoverState = {
  ...LAYOUT,
  art: 'frontend',
  theme: null,
  colors: {},
  title: '',
  size: 'og',
  motion: true,
}

export function coverValues(s: CoverState): Record<string, string> {
  const layout = Object.fromEntries(
    (Object.keys(LAYOUT) as (keyof CoverLayout)[])
      .filter((k) => JSON.stringify(s[k]) !== JSON.stringify(LAYOUT[k]))
      .map((k) => [k, s[k]])
  )
  return {
    k: Object.keys(layout).length ? JSON.stringify(layout) : '',
    tab: 'covers',
    a: s.art === COVER_BLANK.art ? '' : s.art,
    th: s.theme ?? '',
    c: Object.keys(s.colors).length ? JSON.stringify(s.colors) : '',
    t: s.title,
    z: s.size === COVER_BLANK.size ? '' : s.size,
    m: s.motion ? '' : '0',
  }
}

function cleanLayout(json: string | null): CoverLayout {
  let raw: Record<string, unknown> = {}
  try {
    raw = JSON.parse(json ?? '') ?? {}
  } catch {
    // not a saved layout
  }
  const num = (key: 'scale' | 'x' | 'y' | 'titleScale' | 'speed', min: number, max: number) => {
    const v = raw[key]
    return typeof v === 'number' && Number.isFinite(v)
      ? Math.min(max, Math.max(min, v))
      : LAYOUT[key]
  }
  const words: CoverLayout['words'] = {}
  for (const [k, v] of Object.entries((raw.words as object | null) ?? {}))
    if (/^[1-3]?\d$/.test(k) && typeof v === 'string') words[Number(k)] = v.slice(0, 30)
  return {
    scale: num('scale', 0.5, 1.6),
    x: num('x', -200, 200),
    y: num('y', -120, 120),
    titleScale: num('titleScale', 0.6, 1.8),
    titleTop: raw.titleTop === true,
    subtitle: typeof raw.subtitle === 'string' ? raw.subtitle.slice(0, 60) : '',
    pattern: Object.hasOwn(PATTERNS, String(raw.pattern))
      ? (raw.pattern as Pattern)
      : LAYOUT.pattern,
    speed: num('speed', 0.25, 3),
    words,
  }
}

/** Links and imported files can hold anything, so every value is checked. */
export function cleanCover(get: (key: string) => string | null): CoverState {
  const art = get('a')
  const theme = get('th')
  const size = get('z')
  let raw: Record<string, unknown> | null = null
  try {
    raw = JSON.parse(get('c') ?? '')
  } catch {
    // not saved colours
  }
  const colors: CoverState['colors'] = {}
  for (const k of COVER_COLORS) {
    const v = raw?.[k]
    if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) colors[k] = v
  }
  return {
    ...cleanLayout(get('k')),
    art: art && Object.hasOwn(COVERS, art) ? (art as CoverKey) : COVER_BLANK.art,
    theme: theme === 'light' || theme === 'dark' ? theme : null,
    colors,
    title: (get('t') ?? '').slice(0, 42),
    size: size && Object.hasOwn(SIZES, size) ? (size as SizeKey) : COVER_BLANK.size,
    motion: get('m') !== '0',
  }
}

/** The art is 320x195 around (200, 112); the frame grows to the chosen shape. */
export function coverFrame(size: SizeKey, title: string, subtitle = '', top = false) {
  const { w, h } = SIZES[size]
  const room = (title ? 46 : 0) + (subtitle ? 24 : 0)
  const vw = Math.max(330, (205 + room) * (w / h))
  const vh = vw / (w / h)
  return {
    x: 200 - vw / 2,
    // the text takes its room above or below the drawing
    y: 112.5 + (top ? -room : room) / 2 - vh / 2,
    w: vw,
    h: vh,
    titleSize: Math.min(20, (vw - 30) / (title.length * 0.58 || 1)),
  }
}
