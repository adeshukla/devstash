import { H1_DISPLAY } from '@/lib/utils/typography'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildOgImageUrl } from '@/lib/seo/ogImage'
import { Breadcrumb } from '@/components/layout'
import { PageFacts } from '@/components/ui/PageFacts'
import { type IconName } from '@/components/icons/Icon'
import { CategoryIndex } from '@/components/sections/CategoryIndex'
import { BrandWall } from '@/components/sections/BrandWall'
import toolsData from '@/content/tools/tools.json'

const title = 'Tools — The Developer Stack Adesh Uses Daily'
const description =
  'The actual tools Adesh runs every day — editor, AI assistants, terminal, design, and deployment picks. No affiliate links and no sponsored placements.'

export const metadata: Metadata = buildMetadata({
  title,
  description,
  canonical: '/tools',
  ogImage: buildOgImageUrl({ title, description, type: 'website' }),
})

// ─── Types ────────────────────────────────────────────────────────────────────

interface Tool {
  id: string
  name: string
  description: string
  url: string
  category: 'editor' | 'terminal' | 'browser' | 'design' | 'productivity' | 'ai' | 'devtools'
  tags: string[]
  free: boolean
  /** Brand colour for the card hover: a hex, or "mono" for black-and-white brands. */
  brand?: string
}

const CATEGORY_LABELS: Record<Tool['category'], string> = {
  editor: 'Editor',
  terminal: 'Terminal & Shell',
  browser: 'Browser',
  design: 'Design',
  productivity: 'Productivity',
  ai: 'AI & LLMs',
  devtools: 'Dev & Deployment',
}

const CATEGORY_ICONS: Record<Tool['category'], IconName> = {
  editor: 'editor',
  terminal: 'terminal',
  browser: 'browser',
  design: 'design',
  productivity: 'productivity',
  ai: 'ai',
  devtools: 'devtools',
}

const CATEGORY_ORDER: Tool['category'][] = [
  'editor',
  'ai',
  'terminal',
  'design',
  'devtools',
  'productivity',
  'browser',
]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ToolsPage() {
  const tools = toolsData as Tool[]

  const grouped = tools.reduce<Partial<Record<Tool['category'], Tool[]>>>((acc, t) => {
    acc[t.category] = [...(acc[t.category] ?? []), t]
    return acc
  }, {})

  const orderedCats = CATEGORY_ORDER.filter((cat) => grouped[cat]?.length)
  const freeCount = tools.filter((t) => t.free).length

  return (
    <div>
      {/* Breadcrumb handles its own buildBreadcrumbSchema JsonLd internally */}
      <section className="border-ds-border border-b py-16">
        <div className="max-w-site mx-auto px-6">
          <Breadcrumb
            items={[
              { name: 'Home', url: 'https://devstash.me' },
              { name: 'Tools', url: 'https://devstash.me/tools' },
            ]}
          />
          <div className="mt-6 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <h1 className={`${H1_DISPLAY}`}>What&apos;s actually on my machine</h1>
              <p className="text-ds-muted mt-4 max-w-[68ch] text-lg leading-relaxed">
                The stack I reach for every day, and what each thing is genuinely for. No affiliate
                links, no sponsored picks, nothing I don&apos;t open in a normal week.
              </p>
            </div>
            <BrandWall items={tools} />
          </div>
          <PageFacts
            items={[
              { value: tools.length, label: 'tools' },
              { value: freeCount, label: 'free' },
              { value: orderedCats.length, label: 'categories' },
            ]}
          />
        </div>
      </section>

      <section className="py-6">
        <CategoryIndex
          slider
          groups={orderedCats.map((cat) => ({
            key: cat,
            label: CATEGORY_LABELS[cat],
            icon: CATEGORY_ICONS[cat],
            entries: (grouped[cat] ?? []).map((t) => ({
              id: t.id,
              title: t.name,
              href: t.url,
              meta: new URL(t.url).hostname.replace(/^www\./, ''),
              paid: !t.free,
              description: t.description,
              brand: t.brand,
            })),
          }))}
        />
      </section>
    </div>
  )
}
