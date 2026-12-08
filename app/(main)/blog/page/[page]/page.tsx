import { type Metadata } from 'next'
import { notFound } from 'next/navigation'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildOgImageUrl } from '@/lib/seo/ogImage'
import { BlogIndex, blogPageCount, BLOG_TITLE, BLOG_DESCRIPTION } from '@/components/blog/BlogIndex'

type Props = { params: Promise<{ page: string }> }

export function generateStaticParams() {
  return Array.from({ length: blogPageCount() - 1 }, (_, i) => ({ page: String(i + 2) }))
}

// Paginated views self-canonicalise: they are the only internal links to older posts.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params
  return buildMetadata({
    title: `${BLOG_TITLE} — Page ${page}`,
    description: BLOG_DESCRIPTION,
    canonical: `/blog/page/${page}`,
    type: 'website',
    ogImage: buildOgImageUrl({ title: BLOG_TITLE, description: BLOG_DESCRIPTION, type: 'website' }),
  })
}

export default async function BlogPaginatedPage({ params }: Props) {
  const page = Number((await params).page)
  if (!Number.isInteger(page) || page < 2 || page > blogPageCount()) notFound()
  return <BlogIndex page={page} />
}

export const revalidate = 86400
