// app/(main)/blog/[slug]/page.tsx
import { H1_HEADLINE } from '@/lib/utils/typography'
import { notFound } from 'next/navigation'
import { type Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'
import rehypePrettyCode from 'rehype-pretty-code'
import type { PluggableList } from 'unified'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildOgImageUrl } from '@/lib/seo/ogImage'
import { JsonLd } from '@/components/seo/JsonLd'
import { buildBlogPostingSchema, buildFAQSchema } from '@/lib/schema/builders'
import { Breadcrumb } from '@/components/layout'
import { Badge, Button, Reveal, MountReveal } from '@/components/ui'
import { BlogHeroCover } from '@/components/blog/BlogHeroCover'
import { CtaCard } from '@/components/sections/CtaCard'
import { CategoryIllustration } from '@/components/illustrations/CategoryIllustration'
import { TOC } from '@/components/blog/TOC'
import { AuthorBio } from '@/components/blog/AuthorBio'
import { RelatedPosts } from '@/components/blog/RelatedPosts'
import { ReadTracker } from '@/components/blog/ReadTracker'
import { ReadingProgress } from '@/components/blog/ReadingProgress'
import { mdxComponents } from '@/components/blog/MDXComponents'
import { getAllPosts, getPostBySlug, getRelatedPosts } from '@/lib/markdown/blog'
import { isLiveOn } from '@/lib/markdown/schedule'
import { extractTOC } from '@/lib/utils/toc'
import { formatDate } from '@/lib/automation/utils'

// ─── Static Params ────────────────────────────────────────────────────────────

export async function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }))
}

// ─── Metadata ─────────────────────────────────────────────────────────────────

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) return {}

  return buildMetadata({
    title: post.seoTitle ?? post.title,
    description: post.description,
    canonical: `/blog/${post.slug}`,
    type: 'article',
    ogImage: buildOgImageUrl({
      title: post.title,
      description: post.description,
      type: 'article',
      category: post.category,
      readingTime: post.readingTime,
    }),
    publishedTime: post.createdAt,
    modifiedTime: post.updatedAt,
    authors: [post.author],
    section: post.category,
    tags: post.tags,
  })
}

// ─── MDX Options ──────────────────────────────────────────────────────────────
// Cast to PluggableList (mutable) to satisfy unified's type expectations.
// rehype-pretty-code types are not fully compatible with PluggableList yet.

const remarkPlugins: PluggableList = [remarkGfm]

const rehypePlugins: PluggableList = [
  rehypeSlug,
  [
    rehypePrettyCode,
    {
      theme: { dark: 'github-dark-dimmed', light: 'github-light' },
      defaultLang: 'plaintext',
    },
  ],
]

// ─── Page ─────────────────────────────────────────────────────────────────────

function shortDate(d: string): string {
  return new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post || post.draft || !isLiveOn(post.createdAt)) notFound()

  const toc = extractTOC(post.content)
  // A leading "**Short answer:** ..." paragraph is shown as a callout straight
  // under the hero (same text, same place in the DOM order, just styled).
  const sa = post.content.match(/^\s*\*\*Short answer:\*\*\s*([^\n]+(?:\n(?!\s*\n)[^\n]+)*)/)
  const shortAnswer = sa ? sa[1] : null
  const bodySource = sa ? post.content.slice(sa[0].length) : post.content
  const relatedPosts = getRelatedPosts(post.slug)

  return (
    <>
      <JsonLd data={buildBlogPostingSchema(post)} />
      {post.faqs && post.faqs.length > 0 && <JsonLd data={buildFAQSchema(post.faqs)} />}
      <ReadingProgress />
      <ReadTracker slug={post.slug} />

      <section className="border-ds-border border-b py-16">
        {/* max-w-6xl, matching the content section below — only the text
            block (badge/h1/description/meta, its own max-w-3xl further
            down) was ever meant to read narrow; the image/breadcrumb were
            always meant to use the full section width. -3xl and -4xl here
            both constrained the image too, which is what made it read
            small — this restores its original width. */}
        <div className="mx-auto max-w-7xl px-6">
          <Breadcrumb
            items={[
              { name: 'Blog', url: 'https://devstash.me/blog' },
              { name: post.title, url: `https://devstash.me/blog/${post.slug}` },
            ]}
          />

          {/* ── Hero ── */}
          <header className="mt-6 grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
            <div>
              <MountReveal>
                <div className="mb-4 flex items-center gap-3">
                  <Link href={`/blog/category/${post.category}`}>
                    <Badge variant="blue">{post.category.replace('-', ' ')}</Badge>
                  </Link>
                  <span className="text-ds-muted text-xs">{post.readingTime} min read</span>
                </div>
              </MountReveal>

              {/* No reveal on the h1: it is the LCP element. */}
              <h1 className={`${H1_HEADLINE} mb-4`}>{post.title}</h1>

              <MountReveal delay={120}>
                <p className="text-ds-muted mb-6 text-lg leading-relaxed">{post.description}</p>
              </MountReveal>

              <MountReveal delay={200}>
                <p className="text-ds-muted flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[13px]">
                  <span className="text-ds-text font-sans text-sm font-semibold">
                    {post.author}
                  </span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={post.createdAt}>{shortDate(post.createdAt)}</time>
                  {post.updatedAt !== post.createdAt && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        updated <time dateTime={post.updatedAt}>{shortDate(post.updatedAt)}</time>
                      </span>
                    </>
                  )}
                </p>
              </MountReveal>

              {post.tags.length > 0 && (
                <MountReveal delay={260}>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {post.tags.map((tag) => (
                      <a
                        key={tag}
                        href={`/blog/tag/${tag}`}
                        className="bg-ds-surface2 text-ds-muted hover:text-ds-accent rounded px-2.5 py-0.5 font-mono text-xs transition-colors"
                      >
                        #{tag}
                      </a>
                    ))}
                  </div>
                </MountReveal>
              )}
            </div>

            {/* Same image the listing card shows — featuredImage when the file
                really exists (lib/markdown/blog.ts guarantees it), otherwise
                the generated illustration, whose box matches its own aspect
                ratio so nothing is cropped or letterboxed. */}
            <MountReveal delay={80}>
              <BlogHeroCover
                readingTime={post.readingTime}
                tags={post.tags}
                updated={post.updatedAt !== post.createdAt ? shortDate(post.updatedAt) : undefined}
              >
                {post.featuredImage ? (
                  <Image
                    src={post.featuredImage}
                    alt={post.title}
                    fill
                    priority
                    className="object-cover"
                    sizes="(min-width: 1024px) 560px, 100vw"
                  />
                ) : (
                  <CategoryIllustration category={post.category} kind="blog" seed={post.slug} />
                )}
              </BlogHeroCover>
            </MountReveal>
          </header>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-6">
          {/* ── Content + TOC layout ── */}
          <div className="lg:grid lg:grid-cols-[1fr_270px] lg:gap-14">
            {/* Article body */}
            <article className="max-w-4xl min-w-0">
              {/* Mobile TOC */}
              {toc.length > 0 && (
                <div className="mb-8 lg:hidden">
                  <TOC items={toc} compact />
                </div>
              )}

              {shortAnswer && (
                <aside
                  aria-label="Short answer"
                  className="border-ds-accent bg-ds-surface mb-8 rounded-r-lg border-l-4 py-4 pr-5 pl-5"
                >
                  <p className="text-ds-accent-strong text-sm font-semibold">Short answer</p>
                  <div className="text-ds-text mt-1 text-[17px] leading-relaxed [&_a]:underline [&_p]:m-0 [&_p]:first-letter:uppercase">
                    <MDXRemote source={shortAnswer} components={mdxComponents} />
                  </div>
                </aside>
              )}

              <MDXRemote
                source={bodySource}
                components={mdxComponents}
                options={{ mdxOptions: { remarkPlugins, rehypePlugins } }}
              />

              {/* Visible Q&A. FAQPage markup is only valid when the same text
                  is on the page, so this renders exactly what the JSON-LD says. */}
              {post.faqs && post.faqs.length > 0 && (
                <section
                  aria-labelledby="quick-answers"
                  className="border-ds-border bg-ds-surface rounded-card mt-14 border p-6 sm:p-8"
                >
                  <div className="border-ds-border mb-2 flex items-center justify-between gap-4 border-b pb-4">
                    <h2
                      id="quick-answers"
                      className="text-ds-text scroll-mt-24 font-sans text-xl font-semibold sm:text-2xl"
                    >
                      Quick answers
                    </h2>
                    <span className="text-ds-muted font-mono text-xs">
                      {post.faqs.length} questions
                    </span>
                  </div>
                  <div className="divide-ds-border divide-y">
                    {post.faqs.map((faq, i) => (
                      <details key={faq.question} open={i === 0} className="group py-4 last:pb-0">
                        <summary className="text-ds-text focus-visible:outline-ds-accent flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-sans text-base font-semibold sm:text-lg [&::-webkit-details-marker]:hidden">
                          {faq.question}
                          <span
                            aria-hidden="true"
                            className="text-ds-muted shrink-0 font-mono text-xl transition-transform group-open:rotate-45"
                          >
                            +
                          </span>
                        </summary>
                        <p className="text-ds-muted mt-1 pb-1 leading-7">{faq.answer}</p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* Pointer to the hiring page, for readers who came to get something built */}
              <div className="mt-12">
                <CtaCard
                  compact
                  eyebrow="Reply within 24 hours"
                  title="Need something like this built or fixed?"
                  actions={
                    <Button href="/services" size="md">
                      See services →
                    </Button>
                  }
                >
                  Custom websites, landing pages and speed fixes.
                </CtaCard>
              </div>

              {/* Author */}
              <Reveal className="border-ds-border mt-12 border-t pt-10">
                <AuthorBio author={post.author} />
              </Reveal>
            </article>

            {/* Desktop TOC sidebar */}
            {toc.length > 0 && (
              <aside className="hidden lg:block">
                <div className="sticky top-24">
                  <TOC items={toc} />
                </div>
              </aside>
            )}
          </div>

          {/* ── Related Posts ── */}
          {relatedPosts.length > 0 && (
            <Reveal className="border-ds-border mt-16 border-t pt-12">
              <RelatedPosts posts={relatedPosts} />
            </Reveal>
          )}
        </div>
      </section>
    </>
  )
}

// Re-render daily so a post scheduled for today (future createdAt, see
// lib/markdown/schedule.ts) appears without a redeploy.
export const revalidate = 86400
