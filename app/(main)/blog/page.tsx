// app/(main)/blog/page.tsx
import { IS_STATIC_MIRROR, readSearchParams } from '@/lib/utils/staticMirror'
import { H1_DISPLAY } from '@/lib/utils/typography'
import { Suspense } from 'react'
import { type Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildOgImageUrl } from '@/lib/seo/ogImage'
import { JsonLd } from '@/components/seo/JsonLd'
import { buildBreadcrumbSchema, buildWebSiteSchema } from '@/lib/schema/builders'
import { Breadcrumb } from '@/components/layout'
import { Icon } from '@/components/icons/Icon'
import { Pagination } from '@/components/ui/Pagination'
import { PageFacts } from '@/components/ui/PageFacts'
import { BlogList } from '@/components/blog/BlogList'
import { BlogFilter } from '@/components/blog/BlogFilter'
import { getAllPosts, getAllCategories, getAllTags } from '@/lib/markdown/blog'
import { type BlogCategory } from '@/types/blog'

// The static mirror cannot paginate (no ?page=), so it lists every post on one page.
const POSTS_PER_PAGE = IS_STATIC_MIRROR ? 1000 : 9

const title = 'Blog — Frontend, Automation & AI Workflows'
const description =
  'Articles on frontend development, automation, AI workflows, and developer tooling — practical write-ups from things Adesh figures out while building.'

type Props = {
  searchParams: Promise<{
    category?: string
    tag?: string
    page?: string
  }>
}

/**
 * Canonical has to depend on the query string here.
 *
 * This was a static `canonical: '/blog'`, so every paginated and filtered view
 * told Google it was a duplicate of page 1. `/blog?page=2` and `/blog?page=3`
 * are the only internal links to 16 of the 25 posts, and pointing their
 * canonical at `/blog` discards exactly that discovery path — while the posts
 * themselves sat in "Discovered – currently not indexed".
 *
 * Paginated views now self-canonicalise (Google's guidance for pagination),
 * and the `?category=` / `?tag=` filtered views canonicalise to the dedicated
 * `/blog/category/<c>` and `/blog/tag/<t>` routes, which render the same set.
 */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { category, tag, page } = await readSearchParams(searchParams)
  const pageNum = Math.max(1, parseInt(page ?? '1', 10) || 1)

  let canonical = '/blog'
  if (category) canonical = `/blog/category/${category}`
  else if (tag) canonical = `/blog/tag/${tag}`
  else if (pageNum > 1) canonical = `/blog?page=${pageNum}`

  return buildMetadata({
    title: pageNum > 1 && !category && !tag ? `${title} — Page ${pageNum}` : title,
    description,
    canonical,
    type: 'website',
    ogImage: buildOgImageUrl({ title, description, type: 'website' }),
  })
}

export default async function BlogPage({ searchParams }: Props) {
  const { category, tag, page: pageParam } = await readSearchParams(searchParams)

  const currentPage = Math.max(1, parseInt(pageParam ?? '1', 10))
  const allPosts = getAllPosts()
  const categories = getAllCategories()
  const tags = getAllTags()

  // Filter
  let filtered = allPosts
  if (category) filtered = filtered.filter((p) => p.category === (category as BlogCategory))
  if (tag) filtered = filtered.filter((p) => p.tags.includes(tag))

  // Paginate
  const totalPages = Math.max(1, Math.ceil(filtered.length / POSTS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const start = (safePage - 1) * POSTS_PER_PAGE
  const paged = filtered.slice(start, start + POSTS_PER_PAGE)

  const currentParams: Record<string, string> = {}
  if (category) currentParams.category = category
  if (tag) currentParams.tag = tag

  const breadcrumbs = [
    { name: 'Home', url: 'https://devstash.me' },
    { name: 'Blog', url: 'https://devstash.me/blog' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbSchema(breadcrumbs)} />
      <JsonLd data={buildWebSiteSchema()} />

      {/* ── Header — same bordered-section rhythm as every other page header
          (Tools, Resources, Lab): border-b py-16, mx-auto px-6. The facts
          row describes the whole blog, so it stays the same on filtered and
          paginated views. ── */}
      <section className="border-ds-border border-b py-16">
        <div className="max-w-site mx-auto px-6">
          <Breadcrumb items={[{ name: 'Blog', url: 'https://devstash.me/blog' }]} />

          <div className="mt-6">
            <h1 className={`${H1_DISPLAY} mb-3`}>Blog</h1>
            <p className="text-ds-muted max-w-xl">
              Writing about frontend systems, automation, AI workflows, and things I figure out
              while building.
            </p>
          </div>
          <PageFacts
            items={[
              { value: allPosts.length, label: 'posts' },
              { value: categories.length, label: 'topics' },
              {
                value: allPosts.reduce((min, p) => min + p.readingTime, 0),
                label: 'min of reading',
              },
              // Evergreen on purpose — a "latest post" date ages the whole
              // site the moment posting slows down.
              {
                value: Math.round(
                  allPosts.reduce((min, p) => min + p.readingTime, 0) / Math.max(allPosts.length, 1)
                ),
                suffix: ' min',
                label: 'avg. read',
              },
            ]}
          />
        </div>
      </section>

      {/* ── Content ── */}
      <section className="py-16">
        <div className="max-w-site mx-auto px-6">
          {/* Layout: filter bar + post grid. BlogFilter is compact on mobile
              (horizontal-scroll category strip, tags collapsed) so it can sit
              at the top — like every major filter UI — without pushing cards
              out of the first fold. Becomes the left sidebar at lg. */}
          <div className="flex flex-col lg:grid lg:grid-cols-[240px_1fr] lg:gap-10">
            {/* Filter bar / sidebar */}
            <aside className="mb-6 lg:mb-0">
              <Suspense>
                <BlogFilter
                  categories={categories}
                  tags={tags}
                  selectedCategory={category}
                  selectedTag={tag}
                />
              </Suspense>
            </aside>

            {/* Post grid */}
            <section>
              {/* Result count + RSS — was a standalone pill floating in the
                  header, disconnected from everything around it. This row
                  is the actual "content" line it belongs next to. */}
              <div className="mb-6 flex items-center justify-between gap-4">
                <p className="text-ds-muted text-sm">
                  {filtered.length === 0
                    ? 'No posts found'
                    : `${filtered.length} post${filtered.length === 1 ? '' : 's'}`}
                  {category && (
                    <>
                      {' '}
                      in <span className="text-ds-text">{category}</span>
                    </>
                  )}
                  {tag && (
                    <>
                      {' '}
                      tagged <span className="text-ds-text font-mono">#{tag}</span>
                    </>
                  )}
                </p>
                <a
                  href="/feed.xml"
                  aria-label="RSS feed"
                  className="ring-hover border-ds-border text-ds-muted hover:text-ds-accent flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border transition-colors"
                >
                  <Icon name="rss" className="h-3.5 w-3.5" />
                </a>
              </div>

              <BlogList posts={paged} />

              {totalPages > 1 && (
                <div className="mt-10">
                  <Pagination
                    currentPage={safePage}
                    totalPages={totalPages}
                    baseUrl="/blog"
                    searchParams={currentParams}
                  />
                </div>
              )}
            </section>
          </div>
        </div>
      </section>
    </>
  )
}

// Re-render hourly so a post scheduled for today (future createdAt, see
// lib/markdown/schedule.ts) appears without a redeploy.
export const revalidate = 3600
