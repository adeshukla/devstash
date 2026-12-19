import { MetadataRoute } from 'next'
import { getAllPosts, getAllCategories } from '@/lib/markdown/blog'
import { getAllProjects, projectPath } from '@/lib/markdown/projects'
import { extensions } from '@/content/metadata/extensions'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://devstash.me'

/**
 * Newest `updatedAt` among the given posts, as the archive's real lastmod.
 *
 * Every route below used to report `lastModified: new Date()`, i.e. "modified
 * right now" on every single fetch of the sitemap. Google's documented
 * behaviour is to start ignoring `lastmod` entirely once it proves unreliable,
 * which is exactly the wrong outcome on a site whose problem is that new posts
 * sit in "Discovered – currently not indexed". Static pages now omit lastmod
 * rather than assert something false, and every content route derives it from
 * the content itself.
 */
function newestUpdate(posts: { updatedAt: string }[]): Date | undefined {
  const times = posts.map((p) => new Date(p.updatedAt).getTime()).filter((t) => !Number.isNaN(t))
  return times.length ? new Date(Math.max(...times)) : undefined
}

export default function sitemap(): MetadataRoute.Sitemap {
  const allPosts = getAllPosts()
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, changeFrequency: 'weekly', priority: 1.0 },
    {
      url: `${BASE_URL}/about`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/projects`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/extensions`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...extensions.map((e) => ({
      url: `${BASE_URL}/extensions/${e.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    { url: `${BASE_URL}/blog`, changeFrequency: 'daily', priority: 0.9 },
    {
      url: `${BASE_URL}/lab`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/resources`,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/tools`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/contact`,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/services`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/agencies`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/uses`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/privacy`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/terms`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]

  const blogRoutes: MetadataRoute.Sitemap = allPosts.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const projectRoutes: MetadataRoute.Sitemap = getAllProjects().map((project) => ({
    url: `${BASE_URL}${projectPath(project)}`,
    lastModified: new Date(project.endDate ?? project.startDate),
    changeFrequency: 'monthly',
    priority: 0.8,
  }))

  // Category archives are listed. Tag archives are noindex (they repeat the category
  // pages), so they are left out.
  const categoryRoutes: MetadataRoute.Sitemap = getAllCategories().map(({ category }) => ({
    url: `${BASE_URL}/blog/category/${category}`,
    lastModified: newestUpdate(allPosts.filter((p) => p.category === category)),
    changeFrequency: 'weekly',
    priority: 0.5,
  }))

  // Every /lab/* page is a real, working tool.
  const labToolRoutes: MetadataRoute.Sitemap = [
    'utm-builder',
    'utm-link-checker',
    'utm-report-cleaner',
    'qr-code-generator',
    'whatsapp-link-generator',
    'ga4-event-builder',
    'og-image-maker',
    'css-shapes-playground',
    'meta-tag-generator',
    'illustration-generator',
    'ai-content-pipeline',
  ].map((slug) => ({
    url: `${BASE_URL}/lab/${slug}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [...staticRoutes, ...blogRoutes, ...projectRoutes, ...categoryRoutes, ...labToolRoutes]
}

// Re-render daily so a post scheduled for today (future createdAt, see
// lib/markdown/schedule.ts) appears without a redeploy.
export const revalidate = 86400
