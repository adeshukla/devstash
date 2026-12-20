// Data for the About page "Tech I use" stage (components/sections/TechStack.tsx).
//
// Ordered by what can actually be defended in an interview, strongest first,
// not by what looks most impressive in a list. Every `proof` line is a fact
// that is true of THIS repo or of the Chetu work in the About page timeline —
// nothing here is a claim about a client, a metric or a certification.
//
// Client-safe: no server-only imports. The Tailwind label comes from
// lib/site/stack.ts (which reads package.json) and is passed in by the page.
import { BRAND_COLORS, BRAND_MARKS, CONCEPT_MARKS } from './techIcons'

/** What a skill adds to the illustrative sample page. */
export type TechEffect =
  | 'structure'
  | 'style'
  | 'utility'
  | 'design'
  | 'resp'
  | 'a11y'
  | 'seo'
  | 'perf'
  | 'test'
  | 'fmt'
  | 'pkg'
  | 'vcs'

export interface TechSkill {
  name: string
  /** Key into BRAND_MARKS (official logo) or CONCEPT_MARKS (drawn glyph). */
  mark: string
  brand: boolean
  /** Brand colour for logos; the soft accent blue for drawn concept marks. */
  color: string
  effect: TechEffect
  proof: string
  group: number
}

export const TECH_GROUPS = [
  'Interface',
  'Frameworks & Languages',
  'Accessibility & SEO',
  'Performance',
  'Design',
  'Tooling & Automation',
] as const

/** One row of the build log; lights up when its effect is on. */
export const TECH_LOG: { effect: TechEffect; name: string; text: string }[] = [
  { effect: 'structure', name: 'structure', text: 'h1, landmarks' },
  { effect: 'style', name: 'style', text: 'layout, color, type' },
  { effect: 'utility', name: 'utility', text: 'tokens as classes' },
  { effect: 'design', name: 'design', text: 'spacing from spec' },
  { effect: 'resp', name: 'responsive', text: '375 · 768 · 1440' },
  { effect: 'a11y', name: 'a11y', text: 'contrast, focus' },
  { effect: 'seo', name: 'seo', text: 'JSON-LD, sitemap' },
  { effect: 'perf', name: 'perf', text: 'LCP / CLS / INP' },
  { effect: 'test', name: 'playwright', text: '3 checks passed' },
  { effect: 'fmt', name: 'prettier', text: 'on commit' },
  { effect: 'pkg', name: 'pnpm', text: 'frozen lockfile' },
  { effect: 'vcs', name: 'git', text: 'committed to dev' },
]

const CONCEPT = '#7fa8f8'

export function buildTechSkills(tailwindLabel: string): TechSkill[] {
  const brand = (
    name: string,
    mark: string,
    effect: TechEffect,
    proof: string,
    group: number
  ): TechSkill => ({ name, mark, brand: true, color: BRAND_COLORS[mark], effect, proof, group })
  const concept = (
    name: string,
    mark: string,
    effect: TechEffect,
    proof: string,
    group: number
  ): TechSkill => ({ name, mark, brand: false, color: CONCEPT, effect, proof, group })

  return [
    // Interface
    brand(
      'HTML',
      'html5',
      'structure',
      'Semantic structure behind the campaign pages and company site I maintained.',
      0
    ),
    brand('CSS', 'css3', 'style', 'Hand-written CSS and SCSS behind those pages.', 0),
    brand(
      tailwindLabel,
      'tailwindcss',
      'utility',
      'Runs this site; tokens live in globals.css @theme.',
      0
    ),
    concept(
      'Responsive Layout',
      'resp',
      'resp',
      'Checked from 320px to 1440px in CI on every release.',
      0
    ),
    concept('Design Systems', 'ds', 'design', 'DevStash’s own ds-* color and type tokens.', 4),
    brand(
      'React',
      'react',
      'structure',
      'Runs this site, exact-pinned, with client components only where a page is interactive.',
      1
    ),
    brand(
      'Next.js (App Router)',
      'nextdotjs',
      'seo',
      'Runs this site: routes, metadata, the sitemap and the OG-image endpoint.',
      1
    ),
    brand(
      'TypeScript',
      'typescript',
      'test',
      'Strict mode here, with unused locals and parameters treated as errors.',
      1
    ),
    brand(
      'JavaScript',
      'javascript',
      'structure',
      'Admin panel UIs and page scripting at IS Software Solutions.',
      1
    ),
    // Accessibility & SEO
    concept(
      'WCAG 2.1 AA',
      'wcag',
      'a11y',
      'The standard the accessibility tests on this site check against.',
      2
    ),
    concept('axe-core', 'axe', 'a11y', 'Part of the pnpm qa accessibility suite here.', 2),
    concept(
      'Semantic HTML',
      'sem',
      'structure',
      'One h1 and a logical heading order on every page.',
      2
    ),
    concept('Structured Data', 'sd', 'seo', 'JSON-LD builders on every page of this site.', 2),
    concept(
      'Sitemaps',
      'map',
      'seo',
      'Generated from content and submitted to Google and Bing.',
      2
    ),
    // Performance
    concept(
      'Core Web Vitals',
      'cwv',
      'perf',
      'Real-user data through Vercel Speed Insights on this site.',
      3
    ),
    brand(
      'Lighthouse',
      'lighthouse',
      'perf',
      'First tool I open for a slow page; fixed LCP and CLS on PPC pages at Chetu.',
      3
    ),
    concept('LCP / CLS / INP', 'lcp', 'perf', 'Fixed LCP and CLS on landing pages at Chetu.', 3),
    concept(
      'Perf Budgets',
      'pb',
      'perf',
      'Motion Lab: every page held to a mobile Core Web Vitals budget.',
      3
    ),
    // Design
    brand('Figma', 'figma', 'design', 'Where the UX interest started; design-to-code handoff.', 4),
    concept(
      'UI/UX Design',
      'ux',
      'design',
      'Tried designing in tools like Figma, then moved to building it.',
      4
    ),
    concept(
      'Design-to-Code Handoff',
      'ho',
      'design',
      'Written up in the Figma-to-production blog post.',
      4
    ),
    // Tooling
    brand('Git', 'git', 'vcs', 'dev goes to staging, main goes to production.', 5),
    brand('pnpm', 'pnpm', 'pkg', 'The only package manager this repo allows.', 5),
    brand('Prettier', 'prettier', 'fmt', 'Runs on every commit here through lint-staged.', 5),
    brand(
      'Playwright',
      'playwright',
      'test',
      'pnpm qa: responsive 320–1440px plus axe on this site.',
      5
    ),
    brand(
      'n8n',
      'n8n',
      'test',
      'Self-hosted workflow automation; the job-application workflow is written up on the blog.',
      5
    ),
    concept(
      'LLM Workflows',
      'llm',
      'seo',
      'Groq runs the AI content pipeline in the Lab, with an automatic fallback provider.',
      5
    ),
  ]
}

/** Inner SVG markup (24x24 viewBox) for a skill's mark. Trusted static strings. */
export function techMarkInner(skill: TechSkill): string {
  return skill.brand ? BRAND_MARKS[skill.mark] : CONCEPT_MARKS[skill.mark]
}

/** A complete standalone SVG string for a skill, e.g. to paint into a texture. */
export function techMarkSvg(skill: TechSkill, light = false): string {
  const inner = techMarkInner(skill)
  // Concept glyphs use a pale blue made for dark panels; on white they need a deeper ink.
  const stroke = light ? '#1d4ed8' : skill.color
  return skill.brand
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${skill.color}">${inner}</svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`
}
