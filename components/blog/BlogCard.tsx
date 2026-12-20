// components/blog/BlogCard.tsx
import Link from 'next/link'
import Image from 'next/image'
import { type BlogPost } from '@/types/blog'
import { Badge, CardTilt } from '@/components/ui'
import { Icon, type IconName } from '@/components/icons/Icon'
import { CategoryIllustration } from '@/components/illustrations/CategoryIllustration'
import { cn } from '@/lib/utils/cn'

interface BlogCardProps {
  post: BlogPost
  featured?: boolean
  /** Shorter card for "related" rows: no description, no tags. */
  compact?: boolean
  className?: string
}

const CATEGORY_COLORS: Record<string, 'blue' | 'purple' | 'green' | 'warn' | 'default' | 'muted'> =
  {
    automation: 'green',
    frontend: 'blue',
    performance: 'warn',
    'ai-workflows': 'purple',
    devtools: 'muted',
    tutorials: 'default',
    career: 'muted',
  }

const CATEGORY_ICONS: Record<string, IconName> = {
  automation: 'automation',
  frontend: 'frontend',
  performance: 'performance',
  'ai-workflows': 'ai',
  devtools: 'devtools',
  tutorials: 'tutorials',
  career: 'career',
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function BlogCard({ post, featured = false, compact = false, className }: BlogCardProps) {
  const badgeVariant = CATEGORY_COLORS[post.category] ?? 'default'
  const badgeIcon = CATEGORY_ICONS[post.category]

  return (
    <CardTilt>
      <article
        className={cn(
          'group bg-ds-surface rounded-card flex flex-col overflow-hidden',
          'card-spotlight card-glow shadow-sm',
          featured && 'md:flex-row',
          className
        )}
      >
        {/* Featured Image */}
        <Link
          href={`/blog/${post.slug}`}
          aria-hidden="true"
          tabIndex={-1}
          className={cn(
            'relative block shrink-0 overflow-hidden',
            featured ? 'aspect-[320/195] md:aspect-auto md:w-80' : 'aspect-[320/195]'
          )}
        >
          {post.featuredImage ? (
            <Image
              src={post.featuredImage}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-200 group-hover:scale-105"
              sizes={
                featured ? '(min-width: 768px) 288px, 100vw' : '(min-width: 1024px) 384px, 100vw'
              }
            />
          ) : (
            <div className="h-full w-full transition-transform duration-200 group-hover:scale-105">
              <CategoryIllustration category={post.category} kind="blog" seed={post.slug} />
            </div>
          )}
          {post.featured && (
            <span className="bg-ds-accent absolute top-3 left-3 rounded-md px-2 py-0.5 text-xs font-semibold text-white">
              Featured
            </span>
          )}
        </Link>

        {/* Content */}
        <div className={cn('flex flex-1 flex-col', compact ? 'p-4' : 'p-5 sm:p-6')}>
          {/* Category + read time */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <Badge variant={badgeVariant} icon={badgeIcon ? <Icon name={badgeIcon} /> : undefined}>
              {post.category.replace('-', ' ')}
            </Badge>
            <span className="text-ds-muted text-xs">{post.readingTime} min read</span>
          </div>

          {/* Title */}
          <Link href={`/blog/${post.slug}`} className="group/title">
            <h2 className="text-ds-text group-hover/title:text-ds-accent mb-2 line-clamp-2 font-sans text-lg leading-snug font-semibold transition-colors sm:text-xl">
              {post.title}
            </h2>
          </Link>

          {/* Description */}
          {!compact && (
            <p className="text-ds-muted mb-4 line-clamp-2 flex-1 text-sm leading-relaxed">
              {post.description}
            </p>
          )}

          {/* Tags */}
          {!compact && post.tags.length > 0 && (
            <div className="mb-4 hidden flex-wrap gap-1.5 sm:flex">
              {post.tags.slice(0, 3).map((tag) => (
                <Link
                  key={tag}
                  href={`/blog/tag/${tag}`}
                  className="bg-ds-surface2 text-ds-muted hover:text-ds-accent inline-flex min-h-6 items-center rounded px-2 py-0.5 font-mono text-xs transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Meta footer */}
          <div
            className={cn(
              'border-ds-border text-ds-muted mt-auto flex items-center gap-2 border-t text-xs',
              compact ? 'pt-3' : 'pt-4'
            )}
          >
            <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
            <span>·</span>
            <span>{post.author}</span>
          </div>
        </div>
      </article>
    </CardTilt>
  )
}
