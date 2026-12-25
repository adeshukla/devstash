// app/(main)/blog/category/[category]/page.tsx
import { H1_DISPLAY } from '@/lib/utils/typography'
import { notFound } from 'next/navigation'
import { type Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildOgImageUrl } from '@/lib/seo/ogImage'
import { Breadcrumb } from '@/components/layout'
import { BlogList } from '@/components/blog/BlogList'
import { BlogLayout } from '@/components/blog/BlogLayout'
import { getAllPosts, getPostsByCategory } from '@/lib/markdown/blog'

import { type BlogCategory, BLOG_CATEGORIES } from '@/types/blog'

// One sentence per category, describing what its posts actually cover. It is the
// meta description and the visible intro, so each archive page has real copy
// instead of just a post count.
const CATEGORY_INTRO: Record<BlogCategory, string> = {
  automation:
    'Notes on n8n workflows, Groq prompts and calendar automation: what I automate, what I deliberately leave manual, and the patterns that held up.',
  frontend:
    'Next.js 16 App Router, Tailwind v4, accessibility, landing pages and custom websites: build notes, debugging write-ups and plain guides for site owners.',
  performance:
    'Core Web Vitals and mobile page speed: why pages are slow on phones, how to fix LCP, INP and layout shift, and what to check before paid traffic.',
  'ai-workflows':
    'AI in day-to-day development: coding assistants, MCP, local models and agentic browsing. Where they help, where they fail, and how I check the output.',
  devtools:
    'Comparisons of developer tooling, written from using it on real projects: what each tool is good at and where the differences actually show up.',
  tutorials:
    'Step-by-step explainers that show the working, such as how CSS cubic-bezier easing curves behave and how to choose one for a real element.',
  career:
    'Working notes on being a solo developer with AI assistants: what got removed from the workload, what did not, and what it asks of you.',
}

// Search title per category; buildMetadata appends " | DevStash".
const CATEGORY_TITLE: Record<BlogCategory, string> = {
  automation: 'Automation Guides: n8n, Groq and Calendar',
  frontend: 'Frontend Guides: Next.js, Tailwind and CSS',
  performance: 'Web Performance and Core Web Vitals Guides',
  'ai-workflows': 'AI Workflows for Developers: Guides',
  devtools: 'Developer Tool Comparisons and Guides',
  tutorials: 'Frontend Tutorials with Working Examples',
  career: 'Developer Career Notes: Working with AI',
}

// ─── Static Params ────────────────────────────────────────────────────────────

export async function generateStaticParams() {
  const cats = [...new Set(getAllPosts().map((p) => p.category))]
  return cats.map((category) => ({ category }))
}

// ─── Metadata ─────────────────────────────────────────────────────────────────

type Props = { params: Promise<{ category: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params
  const label = BLOG_CATEGORIES.find((c) => c.value === category)?.label ?? category
  const desc = CATEGORY_INTRO[category as BlogCategory] ?? `Posts on ${label}.`

  const title = CATEGORY_TITLE[category as BlogCategory] ?? `${label} — Blog`

  return buildMetadata({
    title,
    description: desc,
    canonical: `/blog/category/${category}`,
    type: 'website',
    ogImage: buildOgImageUrl({
      title,
      description: desc,
      type: 'website',
    }),
  })
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function CategoryPage({ params }: Props) {
  const { category } = await params

  const validCategory = BLOG_CATEGORIES.find((c) => c.value === category)
  if (!validCategory) notFound()

  const posts = getPostsByCategory(category as BlogCategory)

  return (
    <>
      <section className="border-ds-border border-b py-16">
        <div className="max-w-site mx-auto px-6">
          <Breadcrumb
            items={[
              { name: 'Blog', url: 'https://devstash.me/blog' },
              { name: validCategory.label, url: `https://devstash.me/blog/category/${category}` },
            ]}
          />

          <div className="mt-6">
            <p className="text-ds-muted mb-2 font-mono text-sm">Category</p>
            <h1 className={`${H1_DISPLAY} mb-3`}>{validCategory.label}</h1>
            <p className="text-ds-muted max-w-2xl">{CATEGORY_INTRO[category as BlogCategory]}</p>
            <p className="text-ds-muted mt-3 font-mono text-sm">
              {posts.length} post{posts.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </section>

      <BlogLayout selectedCategory={category}>
        <BlogList posts={posts} emptyMessage={`No posts in ${validCategory.label} yet.`} />
      </BlogLayout>
    </>
  )
}

// Re-render daily so a post scheduled for today (future createdAt, see
// lib/markdown/schedule.ts) appears without a redeploy.
export const revalidate = 86400
