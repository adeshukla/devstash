import { H1_DISPLAY } from '@/lib/utils/typography'
import type { Metadata } from 'next'
import Link from 'next/link'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildOgImageUrl } from '@/lib/seo/ogImage'
import { Breadcrumb } from '@/components/layout'
import { PageFacts } from '@/components/ui/PageFacts'
import { type IconName } from '@/components/icons/Icon'
import { CategoryIndex, type IndexGroup } from '@/components/sections/CategoryIndex'
import { BrandWall } from '@/components/sections/BrandWall'
import toolsData from '@/content/tools/tools.json'

const title = 'Uses — Stack and Tools Adesh Builds With'
const description =
  'What this site is built on (Next.js, TypeScript, Tailwind, Vercel, n8n) and the editor, AI, terminal and design tools Adesh uses daily. No affiliate links.'

export const metadata: Metadata = buildMetadata({
  title,
  description,
  canonical: '/uses',
  ogImage: buildOgImageUrl({ title, description, type: 'website' }),
})

interface Tool {
  id: string
  name: string
  description: string
  url: string
  category: 'editor' | 'terminal' | 'browser' | 'design' | 'productivity' | 'ai' | 'devtools'
  tags: string[]
  free: boolean
  brand?: string
}

const TOOL_CATEGORIES: Record<Tool['category'], { label: string; icon: IconName }> = {
  editor: { label: 'Editor', icon: 'editor' },
  ai: { label: 'AI & LLMs', icon: 'ai' },
  terminal: { label: 'Terminal & Shell', icon: 'terminal' },
  design: { label: 'Design', icon: 'design' },
  devtools: { label: 'Dev & Deployment', icon: 'devtools' },
  productivity: { label: 'Productivity', icon: 'productivity' },
  browser: { label: 'Browser', icon: 'browser' },
}

const tools = toolsData as Tool[]

// The daily-driver tools (what used to be /tools), grouped by category.
const TOOL_GROUPS: IndexGroup[] = (Object.keys(TOOL_CATEGORIES) as Tool['category'][]).flatMap(
  (cat) => {
    const entries = tools.filter((t) => t.category === cat)
    if (!entries.length) return []
    return [
      {
        key: cat,
        label: TOOL_CATEGORIES[cat].label,
        icon: TOOL_CATEGORIES[cat].icon,
        entries: entries.map((t) => ({
          id: t.id,
          title: t.name,
          href: t.url,
          meta: new URL(t.url).hostname.replace(/^www\./, ''),
          paid: !t.free,
          description: t.description,
          brand: t.brand,
        })),
      },
    ]
  }
)

// Every entry is confirmed from this repo's own package.json / CLAUDE.md —
// nothing here is a guess or a generic dev-blog default (RULE 5).
const GROUPS: IndexGroup[] = [
  {
    key: 'framework',
    label: 'Languages & Framework',
    icon: 'frontend',
    entries: [
      {
        id: 'typescript-handbook',
        title: 'TypeScript',
        href: 'https://www.typescriptlang.org',
        meta: 'typescriptlang.org',
        description:
          'Strict mode with unused locals and parameters treated as errors, so dead code fails the build instead of piling up.',
        brand: '#3178C6',
      },
      {
        id: 'nextjs-docs',
        title: 'Next.js (App Router)',
        href: 'https://nextjs.org',
        meta: 'nextjs.org',
        description:
          'Pinned to an exact version. Server Components by default, with routes, metadata, the sitemap and the OG-image endpoint all coming from it.',
        brand: 'mono',
      },
      {
        id: 'react-docs',
        title: 'React',
        href: 'https://react.dev',
        meta: 'react.dev',
        description:
          'Exact-pinned rather than caret-ranged, so an update never lands unreviewed. Client components only where a page is interactive.',
        brand: '#58C4DC',
      },
      {
        id: 'tailwind-v4-docs',
        title: 'Tailwind CSS v4',
        href: 'https://tailwindcss.com',
        meta: 'tailwindcss.com',
        description:
          'Design tokens live in the @theme block in globals.css, and components use the tokens, not one-off colours.',
        brand: '#38BDF8',
      },
    ],
  },
  {
    key: 'content',
    label: 'Content & Data',
    icon: 'docs',
    entries: [
      {
        id: 'next-mdx-remote',
        title: 'next-mdx-remote',
        href: 'https://github.com/hashicorp/next-mdx-remote',
        meta: 'github.com',
        description:
          'Renders every blog post, which is an .mdx file in the repo, with syntax highlighting and heading anchors.',
      },
      {
        id: 'zod',
        title: 'Zod v4',
        href: 'https://zod.dev',
        meta: 'zod.dev',
        description:
          'Validates what comes in at the edges: the contact form, the admin post API and the AI pipeline request.',
        brand: '#3E67B1',
      },
      {
        id: 'gray-matter',
        title: 'gray-matter',
        href: 'https://github.com/jonschlinkert/gray-matter',
        meta: 'github.com',
        description:
          'Reads each post’s frontmatter (title, tags, dates) so listings, tag pages and the sitemap build themselves.',
      },
    ],
  },
  {
    key: 'infra',
    label: 'Infra & Deployment',
    icon: 'devtools',
    entries: [
      {
        id: 'vercel',
        title: 'Vercel',
        href: 'https://vercel.com',
        meta: 'vercel.com',
        description:
          'Production hosting, a preview deploy of the dev branch as staging, and Speed Insights for real-user performance.',
        brand: 'mono',
      },
      {
        id: 'cloudflare',
        title: 'Cloudflare',
        href: 'https://www.cloudflare.com',
        meta: 'cloudflare.com',
        description:
          'DNS only (grey cloud), no proxy in front of Vercel, so there is one layer to debug.',
        brand: '#F38020',
      },
      {
        id: 'github',
        title: 'GitHub Actions',
        href: 'https://github.com/features/actions',
        meta: 'github.com',
        description:
          'On every push: typecheck, zero-warning lint, unit tests, content and link checks, and a secrets scan. Smoke tests run after each deploy.',
        brand: 'mono',
      },
      {
        id: 'pnpm',
        title: 'pnpm',
        href: 'https://pnpm.io',
        meta: 'pnpm.io',
        description:
          'The only package manager in the repo, with the install and build commands Vercel runs.',
        brand: '#F69220',
      },
    ],
  },
  {
    key: 'automation',
    label: 'Automation & AI',
    icon: 'automation',
    entries: [
      {
        id: 'n8n',
        title: 'n8n',
        href: 'https://n8n.io',
        meta: 'n8n.io',
        description: 'Self-hosted workflow automation for the repetitive work outside the site.',
        brand: '#EA4B71',
      },
      {
        id: 'groq',
        title: 'Groq',
        href: 'https://groq.com',
        meta: 'groq.com',
        description:
          'Runs the AI content pipeline at /lab/ai-content-pipeline, with an automatic fallback provider if it is down.',
        brand: '#F55036',
      },
      {
        id: 'playwright',
        title: 'Playwright',
        href: 'https://playwright.dev',
        meta: 'playwright.dev',
        description:
          'Runs the responsive checks from 320px to 1440px, accessibility audits and post-deploy smoke tests.',
        brand: '#2EAD33',
      },
    ],
  },
]

export default function UsesPage() {
  const all = [...GROUPS, ...TOOL_GROUPS]
  const total = all.reduce((n, g) => n + g.entries.length, 0)

  return (
    <div>
      <section className="border-ds-border border-b py-16">
        <div className="max-w-site mx-auto px-6">
          <Breadcrumb
            items={[
              { name: 'Home', url: 'https://devstash.me' },
              { name: 'Uses', url: 'https://devstash.me/uses' },
            ]}
          />
          <div className="mt-6 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <h1 className={H1_DISPLAY}>What I build with</h1>
              <p className="text-ds-muted mt-4 max-w-[68ch] text-lg leading-relaxed">
                The first four groups ship in this repo: what the site is built with, tested with
                and deployed on, each checked against the project&apos;s own package.json. The rest
                is what is on my machine, which I open in a normal week. No affiliate links, no
                sponsored picks. Looking for tools you can use in the browser? Those are in the{' '}
                <Link href="/lab" className="text-ds-accent underline underline-offset-4">
                  Lab
                </Link>
                .
              </p>
            </div>
            <BrandWall items={tools} />
          </div>
          <PageFacts
            items={[
              { value: total, label: 'entries' },
              { value: all.length, label: 'groups' },
            ]}
          />
        </div>
      </section>

      <section className="py-6">
        <CategoryIndex slider groups={all} />
      </section>

      <section className="border-ds-border border-t py-12">
        <div className="max-w-site mx-auto px-6">
          <p className="text-ds-muted max-w-[68ch]">
            Want the reasoning behind these choices? It&apos;s written up in{' '}
            <Link
              href="/blog/building-devstash-with-nextjs"
              className="text-ds-accent underline underline-offset-4"
            >
              Building DevStash with Next.js 16
            </Link>
            , and the work built on it is on the{' '}
            <Link href="/projects" className="text-ds-accent underline underline-offset-4">
              projects page
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  )
}
