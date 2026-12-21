import { H1_DISPLAY } from '@/lib/utils/typography'
import { JsonLd } from '@/components/seo/JsonLd'
import {
  buildBreadcrumbSchema,
  buildItemListSchema,
  buildWebSiteSchema,
} from '@/lib/schema/builders'
import { Breadcrumb } from '@/components/layout'
import { Icon } from '@/components/icons/Icon'
import { Pagination } from '@/components/ui/Pagination'
import { PageFacts } from '@/components/ui/PageFacts'
import { BlogList } from '@/components/blog/BlogList'
import { BlogLayout } from '@/components/blog/BlogLayout'
import { getAllPosts, getAllCategories } from '@/lib/markdown/blog'

export const POSTS_PER_PAGE = 9

export const BLOG_TITLE = 'Blog — Frontend, Automation & AI Workflows'
export const BLOG_DESCRIPTION =
  'Articles on frontend development, automation, AI workflows, and developer tooling — practical write-ups from things Adesh figures out while building.'

export function blogPageCount() {
  return Math.max(1, Math.ceil(getAllPosts().length / POSTS_PER_PAGE))
}

/** One page of the full post list: /blog is page 1, /blog/page/N the rest. */
export function BlogIndex({ page }: { page: number }) {
  const allPosts = getAllPosts()
  const categories = getAllCategories()
  const totalPages = blogPageCount()
  const start = (page - 1) * POSTS_PER_PAGE
  const paged = allPosts.slice(start, start + POSTS_PER_PAGE)

  const breadcrumbs = [
    { name: 'Home', url: 'https://devstash.me' },
    { name: 'Blog', url: 'https://devstash.me/blog' },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbSchema(breadcrumbs)} />
      <JsonLd data={buildWebSiteSchema()} />
      <JsonLd
        data={buildItemListSchema(
          paged.map((post) => ({ name: post.title, url: `/blog/${post.slug}` }))
        )}
      />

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

      <BlogLayout>
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="text-ds-muted text-sm">
            {allPosts.length === 0
              ? 'No posts found'
              : `${allPosts.length} post${allPosts.length === 1 ? '' : 's'}`}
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
            <Pagination currentPage={page} totalPages={totalPages} baseUrl="/blog" />
          </div>
        )}
      </BlogLayout>
    </>
  )
}
