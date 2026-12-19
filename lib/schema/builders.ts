// lib/schema/builders.ts
import type {
  WithContext,
  Person,
  WebSite,
  BlogPosting,
  SoftwareApplication,
  CreativeWork,
  BreadcrumbList,
  FAQPage,
  ItemList,
  VideoObject,
} from 'schema-dts'
import { siteConfig } from '@/content/metadata/site.config'
import { buildOgImageUrl } from '@/lib/seo/ogImage'
import type { BreadcrumbItem, FAQItem } from '@/types/seo'
import type { ProjectCategory } from '@/types/project'
import { INTRO_VIDEO } from '@/content/metadata/introVideo'

// Stable @id for the author entity, so Person / WebSite / BlogPosting all
// point at the SAME node instead of describing three unrelated "Adesh Shukla"s.
// This is the main lever available for entity disambiguation: the name collides
// with other developers (Devesh / Devashish Shukla) in search results, and
// "DevStash" collides with devstash.dev and an unrelated project of the same
// name — so every signal that ties this specific person to this specific site
// is worth emitting explicitly.
const PERSON_ID = `${siteConfig.url}/#person`
const WEBSITE_ID = `${siteConfig.url}/#website`

// ── Person ────────────────────────────────────────────────────
export function buildPersonSchema(): WithContext<Person> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: siteConfig.author.name,
    url: siteConfig.url,
    email: siteConfig.author.email,
    jobTitle: 'Front-End Developer',
    description:
      'Front-end developer in India. Builds fast, accessible websites and conversion-focused landing pages with React and Next.js, plus free developer tools and VS Code extensions.',
    // Every profile that corroborates the same identity. The X handle was
    // already in site.config but had never been emitted here.
    sameAs: [
      siteConfig.author.github,
      siteConfig.author.linkedin,
      siteConfig.author.x,
      siteConfig.author.devto,
      siteConfig.author.medium,
    ],
    // Matches the location stated on /about and in the homepage hero.
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Ghaziabad',
      addressRegion: 'Delhi NCR',
      addressCountry: 'IN',
    },
    // Topical association — the subjects the site actually covers, so the
    // entity is linked to these areas rather than floating unattached.
    // Topical association for the person, so keep this to what is actually
    // defensible in a conversation — not every technology the site is built
    // with. The site runs on Next.js; that is a fact about the artifact, not a
    // claim about its author's expertise, and those are different things.
    knowsAbout: [
      'User Interface Development',
      'CSS',
      'Design Systems',
      'Web Accessibility',
      'Web Performance',
      'Core Web Vitals',
      'Landing Page Development',
      'Workflow Automation',
    ],
  }
}

// ── WebSite ───────────────────────────────────────────────────
export function buildWebSiteSchema(): WithContext<WebSite> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: siteConfig.name,
    // Disambiguates the bare brand token from the other "DevStash" projects
    // by binding it to the person it belongs to.
    alternateName: `${siteConfig.name} — ${siteConfig.author.name}`,
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: 'en',
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
  }
}

// ── BlogPosting ───────────────────────────────────────────────
interface BlogPostSchema {
  title: string
  slug: string
  description: string
  author: string
  createdAt: string
  updatedAt: string
  featuredImage: string
  canonical: string
  tags: string[]
  category?: string
  readingTime?: number
}

export function buildBlogPostingSchema(post: BlogPostSchema): WithContext<BlogPosting> {
  // No post currently sets `featuredImage`, and resolvePublicImage() returns ''
  // for anything it can't resolve — so `${siteConfig.url}${featuredImage}`
  // was emitting the bare homepage URL as the article image on every post.
  // Google requires `image` to be an actual image; pointing it at an HTML page
  // fails validation and forfeits article rich-result eligibility.
  //
  // Fall back to the same generated /api/og card the page already uses for
  // og:image, so the structured data and the social preview agree.
  const image = post.featuredImage
    ? `${siteConfig.url}${post.featuredImage}`
    : buildOgImageUrl({
        title: post.title,
        description: post.description,
        type: 'article',
        ...(post.category ? { category: post.category } : {}),
        ...(typeof post.readingTime === 'number' ? { readingTime: post.readingTime } : {}),
      })

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.createdAt,
    dateModified: post.updatedAt,
    url: `${siteConfig.url}/blog/${post.slug}`,
    image,
    keywords: post.tags.join(', '),
    author: {
      '@type': 'Person',
      name: post.author,
      url: `${siteConfig.url}/about`,
    },
    publisher: {
      '@type': 'Person',
      name: siteConfig.author.name,
      url: siteConfig.url,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteConfig.url}/blog/${post.slug}`,
    },
  }
}

// ── Project (SoftwareApplication or CreativeWork) ─────────────
interface ProjectSchema {
  title: string
  slug: string
  description: string
  /** Field name must stay `category` — every call site passes a whole `Project`,
   * and `Project` names this field `category`. It was previously declared as
   * `type`, which no caller ever set, so the check below silently fell through
   * and emitted CreativeWork for every project — tools included. */
  category?: ProjectCategory
  githubUrl?: string
  liveUrl?: string
}

/**
 * @param urlOverride Relative path to use as the entity's `url`, for pages that
 * host the tool itself (e.g. `/lab/utm-builder`) rather than its case study.
 * Defaults to the `/projects/<slug>` case-study URL.
 */
export function buildProjectSchema(
  project: ProjectSchema & { labTool?: boolean },
  urlOverride?: string
): WithContext<SoftwareApplication | CreativeWork> {
  const url = urlOverride
    ? `${siteConfig.url}${urlOverride}`
    : `${siteConfig.url}${project.labTool ? `/lab/${project.slug}/case-study` : `/projects/${project.slug}`}`

  if (project.category === 'web-app' || project.category === 'tool') {
    return {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: project.title,
      description: project.description,
      url,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Web',
      author: {
        '@type': 'Person',
        name: siteConfig.author.name,
        url: siteConfig.url,
      },
      ...(project.liveUrl ? { installUrl: project.liveUrl } : {}),
      // Ties this case-study page to the app's own subdomain as one entity.
      ...(project.liveUrl?.startsWith('http') ? { sameAs: [project.liveUrl] } : {}),
      // Every 'tool' project is free to use with no signup. Saying so in
      // markup is what lets an assistant answer "is there a free X" with it.
      ...(project.category === 'tool'
        ? {
            isAccessibleForFree: true,
            offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
          }
        : {}),
    } as WithContext<SoftwareApplication>
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.description,
    url,
    author: {
      '@type': 'Person',
      name: siteConfig.author.name,
      url: siteConfig.url,
    },
    ...(project.githubUrl ? { codeRepository: project.githubUrl } : {}),
  } as WithContext<CreativeWork>
}

// ── Extension (VS Code Marketplace) ───────────────────────────
// installUrl points at the Marketplace listing; sameAs ties this page to it as
// one entity. No rating or install-count fields: the page does not carry them.
export function buildExtensionSchema(ext: {
  slug: string
  listingTitle: string
  summary: string
  version: string
  marketplaceUrl: string
}): WithContext<SoftwareApplication> {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: ext.listingTitle,
    description: ext.summary,
    url: `${siteConfig.url}/extensions/${ext.slug}`,
    applicationCategory: 'DeveloperApplication',
    applicationSubCategory: 'Visual Studio Code extension',
    operatingSystem: 'Visual Studio Code',
    softwareVersion: ext.version,
    installUrl: ext.marketplaceUrl,
    sameAs: [ext.marketplaceUrl],
    author: { '@type': 'Person', name: siteConfig.author.name, url: siteConfig.url },
  } as WithContext<SoftwareApplication>
}

// ── BreadcrumbList ────────────────────────────────────────────
export function buildBreadcrumbSchema(items: BreadcrumbItem[]): WithContext<BreadcrumbList> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${siteConfig.url}${item.url}`,
    })),
  }
}

// ── Services (Person.makesOffer) ──────────────────────────────
// Hangs the offers off the same Person node rather than inventing an
// Organization, so the services attach to the one author entity.
export function buildServicesSchema(
  services: { title: string; body: string }[]
): WithContext<Person> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: siteConfig.author.name,
    url: siteConfig.url,
    makesOffer: services.map(({ title, body }) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: title,
        description: body,
        areaServed: 'IN',
        provider: { '@id': PERSON_ID },
      },
    })),
  }
}

// ── Agency services (Person.makesOffer, starting prices in USD) ─
export function buildAgencyServicesSchema(
  jobs: { title: string; body: string; price: number }[]
): WithContext<Person> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: siteConfig.author.name,
    url: siteConfig.url,
    makesOffer: jobs.map(({ title, body, price }) => ({
      '@type': 'Offer',
      priceSpecification: {
        '@type': 'PriceSpecification',
        minPrice: price,
        priceCurrency: 'USD',
      },
      itemOffered: {
        '@type': 'Service',
        name: title,
        description: body,
        audience: { '@type': 'Audience', audienceType: 'Digital agencies and consultants' },
        provider: { '@id': PERSON_ID },
      },
    })),
  }
}

// ── ItemList ──────────────────────────────────────────────────
export function buildItemListSchema(items: { name: string; url: string }[]): WithContext<ItemList> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: item.url.startsWith('http') ? item.url : `${siteConfig.url}${item.url}`,
    })),
  }
}

// ── FAQPage ───────────────────────────────────────────────────
export function buildFAQSchema(faqs: FAQItem[]): WithContext<FAQPage> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    })),
  }
}

// ── VideoObject (the DevStash intro reel) ─────────────────────
export function buildIntroVideoSchema(): WithContext<VideoObject> {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: INTRO_VIDEO.title,
    description: INTRO_VIDEO.description,
    thumbnailUrl: `${siteConfig.url}${INTRO_VIDEO.poster}`,
    contentUrl: `${siteConfig.url}${INTRO_VIDEO.src}`,
    uploadDate: INTRO_VIDEO.uploadDate,
    duration: `PT${Math.floor(INTRO_VIDEO.durationSeconds / 60)}M${INTRO_VIDEO.durationSeconds % 60}S`,
    width: { '@type': 'QuantitativeValue', value: INTRO_VIDEO.width, unitCode: 'E37' },
    height: { '@type': 'QuantitativeValue', value: INTRO_VIDEO.height, unitCode: 'E37' },
    inLanguage: 'en-IN',
    creator: { '@id': PERSON_ID },
  }
}
