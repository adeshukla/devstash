import { type Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildOgImageUrl } from '@/lib/seo/ogImage'
import { BlogIndex, BLOG_TITLE, BLOG_DESCRIPTION } from '@/components/blog/BlogIndex'

// No searchParams here on purpose: reading them rendered this page on the server
// for every request. Filters and pages are their own static routes, and old
// ?category= / ?tag= / ?page= links redirect in next.config.ts.
export const metadata: Metadata = buildMetadata({
  title: BLOG_TITLE,
  description: BLOG_DESCRIPTION,
  canonical: '/blog',
  type: 'website',
  ogImage: buildOgImageUrl({ title: BLOG_TITLE, description: BLOG_DESCRIPTION, type: 'website' }),
})

export default function BlogPage() {
  return <BlogIndex page={1} />
}

// Re-render daily so a post scheduled for a future createdAt (see
// lib/markdown/schedule.ts) appears without a redeploy.
export const revalidate = 86400
