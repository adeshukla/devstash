import Link from 'next/link'
import Image from 'next/image'
import { Card, Badge, Button, Reveal, CardTilt } from '@/components/ui'
import { CategoryIllustration } from '@/components/illustrations/CategoryIllustration'
import type { BlogPost } from '@/types/blog'

interface FeaturedPostsProps {
  posts: BlogPost[]
}

// Server Component
export function FeaturedPosts({ posts }: FeaturedPostsProps) {
  if (posts.length === 0) return null

  return (
    <section className="border-ds-border border-t py-16">
      <div className="max-w-site mx-auto px-6">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-ds-text text-3xl font-bold tracking-tight sm:text-4xl">
              Latest Writing
            </h2>
            <p className="text-ds-muted mt-1">
              Thoughts on frontend, automation, and developer tooling
            </p>
          </div>
          <Button
            href="/blog"
            variant="ghost"
            size="sm"
            className="flex-shrink-0 self-start p-3 sm:self-auto"
          >
            All posts →
          </Button>
        </div>

        {/* Phones: a swipeable row (CSS scroll-snap, the next card peeks in). From sm up: the grid. */}
        <div className="snap-row sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-8 sm:overflow-visible sm:p-0 xl:grid-cols-4">
          {posts.slice(0, 4).map((post, i) => (
            <Reveal key={post.slug} delay={i * 60} className="snap-item sm:w-auto">
              <CardTilt>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group focus-visible:ring-ds-accent focus-visible:ring-offset-ds-bg rounded-card block focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  <Card variant="spotlight" className="flex h-full flex-col" padding="none">
                    <div className="relative aspect-[320/195] w-full overflow-hidden">
                      {post.featuredImage ? (
                        <Image
                          src={post.featuredImage}
                          alt={post.title}
                          fill
                          className="object-cover transition-transform duration-200 group-hover:scale-105"
                          sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                        />
                      ) : (
                        <div className="h-full w-full transition-transform duration-200 group-hover:scale-105">
                          <CategoryIllustration
                            category={post.category}
                            kind="blog"
                            seed={post.slug}
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-6">
                      {/* Category + read time */}
                      <div className="flex items-center gap-2">
                        <Badge variant="blue">{post.category}</Badge>
                        <span className="text-ds-muted font-mono text-xs">
                          {post.readingTime} min read
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-ds-text group-hover:text-ds-accent line-clamp-2 text-xl font-semibold transition-colors">
                        {post.title}
                      </h3>

                      {/* Excerpt */}
                      <p className="text-ds-muted line-clamp-2 text-sm sm:line-clamp-3">
                        {post.description}
                      </p>

                      {/* Date */}
                      <time
                        dateTime={post.createdAt}
                        className="text-ds-muted mt-auto font-mono text-xs"
                      >
                        {new Date(post.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </time>
                    </div>
                  </Card>
                </Link>
              </CardTilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
