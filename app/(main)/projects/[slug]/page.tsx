import { H1_HEADLINE } from '@/lib/utils/typography'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'
import rehypePrettyCode from 'rehype-pretty-code'
import type { PluggableList } from 'unified'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildOgImageUrl } from '@/lib/seo/ogImage'
import { JsonLd } from '@/components/seo/JsonLd'
import { buildProjectSchema } from '@/lib/schema/builders'
import { Breadcrumb } from '@/components/layout'
import {
  getAllProjects,
  getProjectBySlug,
  parseCaseStudyOutcome,
  projectPath,
} from '@/lib/markdown/projects'
import { getPostBySlug } from '@/lib/markdown/blog'
import { isLiveOn } from '@/lib/markdown/schedule'
import { Badge, Button, ImageGallery, Reveal, MountReveal, Separator } from '@/components/ui'
import { AnimatedCover } from '@/components/sections/AnimatedCover'
import { CtaBand } from '@/components/sections/CtaBand'
import { Icon } from '@/components/icons/Icon'
import { TECH_ICONS } from '@/lib/utils/techIcons'
import { mdxComponents } from '@/components/blog/MDXComponents'

// Same plugin set as the blog post route (app/(main)/blog/[slug]/page.tsx) —
// longDescription is plain prose today, but authoring it as markdown (bold,
// inline code, a link to the repo) shouldn't require a new content pipeline.
// rehype-pretty-code types aren't fully compatible with PluggableList yet.
const remarkPlugins: PluggableList = [remarkGfm]
const rehypePlugins: PluggableList = [
  rehypeSlug,
  [
    rehypePrettyCode,
    { theme: { dark: 'github-dark-dimmed', light: 'github-light' }, defaultLang: 'plaintext' },
  ],
]

// ─── Static generation ────────────────────────────────────────────────────────

export async function generateStaticParams() {
  const projects = await getAllProjects()
  return projects.map((p) => ({ slug: p.slug }))
}

// ─── Dynamic metadata ─────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const project = await getProjectBySlug(slug)

  if (!project) {
    return buildMetadata({
      title: 'Project not found',
      description: 'The project you are looking for does not exist.',
      canonical: `/projects/${slug}`,
      ogImage: buildOgImageUrl({ title: 'Project not found', type: 'website' }),
    })
  }

  // Short names get a keyword suffix; long ones already fill the title budget.
  const withSuffix = project.title.length <= 40 ? `${project.title} — Case Study` : project.title
  // buildMetadata appends " | DevStash" (11 chars); keep the whole title near 60.
  const seoTitle =
    withSuffix.length + 11 > 65 ? `${project.title.split(' — ')[0]} — Case Study` : withSuffix

  // Google cuts snippets near 160 characters; end on a word, not mid-sentence.
  const seoDescription =
    project.description.length <= 160
      ? project.description
      : project.description
          .slice(0, 157)
          .replace(/\s+\S*$/, '')
          .replace(/[,;:—-]\s*$/, '') + '…'

  return buildMetadata({
    title: seoTitle,
    description: seoDescription,
    canonical: projectPath(project),
    type: 'website',
    ogImage: buildOgImageUrl({
      title: project.title,
      description: project.description,
      type: 'project',
    }),
  })
}

// ─── Page ─────────────────────────────────────────────────────────────────────

interface ProjectPageProps {
  params: Promise<{ slug: string }>
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)

  if (!project) notFound()

  const relatedPosts = (project.relatedPosts ?? [])
    .flatMap((s) => getPostBySlug(s) ?? [])
    .filter((p) => !p.draft && isLiveOn(p.createdAt))

  const statusConfig = {
    live: { variant: 'green' as const, label: 'Live' },
    wip: { variant: 'warn' as const, label: 'Work in Progress' },
    archived: { variant: 'muted' as const, label: 'Archived' },
  }
  const statusInfo = project.status ? statusConfig[project.status] : null

  return (
    <>
      {/* Project schema — Breadcrumb handles its own JsonLd internally */}
      <JsonLd data={buildProjectSchema(project)} />

      <div>
        {/* ── Header ── */}
        <section className="border-ds-border border-b py-16">
          <div className="mx-auto max-w-4xl px-6">
            <MountReveal>
              <Breadcrumb
                items={[
                  { name: 'Home', url: 'https://devstash.me' },
                  project.labTool
                    ? { name: 'Lab', url: 'https://devstash.me/lab' }
                    : { name: 'Projects', url: 'https://devstash.me/projects' },
                  {
                    name: project.title,
                    url: `https://devstash.me${projectPath(project)}`,
                  },
                ]}
              />
            </MountReveal>

            {/* Hero illustration — only when there's no real screenshot gallery
                (projects with `interface` already show real UI, no need for a
                decorative stand-in on top of that). */}
            {(!project.interface || project.interface.length === 0) && (
              <MountReveal delay={80}>
                <div className="border-ds-border bg-ds-surface2 rounded-card mt-6 h-56 overflow-hidden border sm:h-64">
                  <AnimatedCover slug={project.slug} stats={project.coverStats} />
                </div>
              </MountReveal>
            )}

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <MountReveal delay={160} className="sm:flex-1">
                <div>
                  <div className="mb-3 flex items-center gap-3">
                    {statusInfo && (
                      <Badge variant={statusInfo.variant} dot>
                        {statusInfo.label}
                      </Badge>
                    )}
                    {project.year && (
                      <span className="text-ds-muted font-mono text-xs">{project.year}</span>
                    )}
                  </div>
                  <h1 className={`${H1_HEADLINE}`}>{project.title}</h1>
                  <p className="text-ds-muted mt-4 max-w-2xl text-lg">{project.description}</p>
                </div>
              </MountReveal>

              {/* Action buttons */}
              <MountReveal delay={240}>
                <div className="flex flex-wrap gap-3">
                  {project.liveUrl && (
                    <Button href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                      <Icon name="external-link" className="h-4 w-4" />
                      Live Demo
                    </Button>
                  )}
                  {project.githubUrl && (
                    <Button
                      href={project.githubUrl}
                      variant="outline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Icon name="github" className="h-4 w-4" />
                      GitHub
                    </Button>
                  )}
                </div>
              </MountReveal>
            </div>

            {/* Tech stack */}
            {project.tech && project.tech.length > 0 && (
              <MountReveal delay={320}>
                <div className="mt-8 flex flex-wrap gap-2">
                  {project.tech.map((t) => {
                    const iconName = TECH_ICONS[t]
                    return (
                      <Badge
                        key={t}
                        variant="default"
                        className="font-mono text-xs"
                        icon={iconName ? <Icon name={iconName} /> : undefined}
                      >
                        {t}
                      </Badge>
                    )
                  })}
                </div>
              </MountReveal>
            )}
          </div>
        </section>

        {/* ── Body ── */}
        <section className="py-16">
          <Reveal className="mx-auto max-w-4xl px-6">
            {project.interface && project.interface.length > 0 && (
              <>
                <h2 className="text-ds-text text-2xl font-bold">Interface</h2>
                <p className="text-ds-muted mt-4 mb-8">
                  User interface flow — from authentication to AI recommendations
                </p>
                <ImageGallery images={project.interface} />
              </>
            )}

            {/* Only needed to separate the Interface gallery from the body text —
                the header section above already has its own border-b, so when
                there's no gallery, a second divider here is redundant (it was
                creating a big dead gap between two lines doing the same job). */}
            {project.interface &&
              project.interface.length > 0 &&
              (project.caseStudy || project.highlights?.length || project.longDescription) && (
                <Separator className="my-10" />
              )}

            {/* Overview, case study, and highlights read as one continuous body —
                each gets generous spacing, not a hard rule between every block. */}
            <div className="flex flex-col gap-12">
              {project.longDescription && (
                <div className="prose prose-invert max-w-none">
                  <MDXRemote
                    source={project.longDescription}
                    components={mdxComponents}
                    options={{ mdxOptions: { remarkPlugins, rehypePlugins } }}
                  />
                </div>
              )}

              {project.caseStudy && (
                <div>
                  <h2 className="text-ds-text mb-6 text-2xl font-bold">Case study</h2>
                  {project.caseStudy.confidentialityNote && (
                    <p className="text-ds-muted border-ds-border bg-ds-surface mb-6 rounded-lg border px-4 py-3 text-sm italic">
                      {project.caseStudy.confidentialityNote}
                    </p>
                  )}
                  <div className="flex flex-col gap-6">
                    <div>
                      <h3 className="text-ds-accent mb-2 font-mono text-sm font-medium">Problem</h3>
                      <p className="text-ds-muted">{project.caseStudy.problem}</p>
                    </div>
                    <div>
                      <h3 className="text-ds-accent mb-2 font-mono text-sm font-medium">
                        Approach
                      </h3>
                      <p className="text-ds-muted">{project.caseStudy.approach}</p>
                    </div>
                    <div>
                      <h3 className="text-ds-accent mb-2 font-mono text-sm font-medium">
                        Key decisions
                      </h3>
                      <ul className="flex flex-col gap-2">
                        {project.caseStudy.decisions.map((d) => (
                          <li key={d} className="flex items-start gap-3">
                            <span className="bg-ds-accent mt-2 h-1.5 w-1.5 shrink-0 rounded-full" />
                            <span className="text-ds-muted">{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {(() => {
                      // A pending outcome is a deliberate "no real metrics to
                      // report, and here's why" note, not a result — label it
                      // as such instead of presenting it under "Outcome",
                      // which reads as though the explanation IS the result.
                      const outcome = parseCaseStudyOutcome(project.caseStudy?.outcome)
                      if (!outcome) return null

                      return (
                        <div>
                          <h3 className="text-ds-accent mb-2 font-mono text-sm font-medium">
                            {outcome.pending ? 'On measurable results' : 'Outcome'}
                          </h3>
                          <p className={outcome.pending ? 'text-ds-muted italic' : 'text-ds-muted'}>
                            {outcome.text}
                          </p>
                        </div>
                      )
                    })()}
                  </div>
                </div>
              )}

              {project.highlights && project.highlights.length > 0 && (
                <div>
                  <h2 className="text-ds-text mb-6 text-2xl font-bold">Highlights</h2>
                  <ul className="flex flex-col gap-3">
                    {project.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span className="bg-ds-accent mt-2 h-1.5 w-1.5 shrink-0 rounded-full" />
                        <span className="text-ds-muted">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {relatedPosts.length > 0 && (
                <div>
                  <h2 className="text-ds-text mb-6 text-2xl font-bold">Related writing</h2>
                  <ul className="flex flex-col gap-3">
                    {relatedPosts.map((post) => (
                      <li key={post.slug}>
                        <Link
                          href={`/blog/${post.slug}`}
                          className="text-ds-accent underline-offset-4 hover:underline"
                        >
                          {post.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Reveal>
        </section>

        <CtaBand
          title="Need something like this built?"
          body="I take on freelance and contract frontend work, remote, for clients worldwide."
          secondary={{ label: 'See services', href: '/services' }}
        />

        {/* ── Back link ── */}
        <div className="border-ds-border border-t py-8">
          <div className="mx-auto max-w-4xl px-6">
            <Link
              href={project.labTool ? `/lab/${project.slug}` : '/projects'}
              className="text-ds-muted hover:text-ds-accent font-mono text-sm transition-colors"
            >
              {project.labTool ? `← Back to the ${project.title}` : '← All projects'}
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}

// Re-render daily so a post scheduled for today (future createdAt, see
// lib/markdown/schedule.ts) appears without a redeploy.
export const revalidate = 86400
