import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { JsonLd } from '@/components/seo/JsonLd'
import { buildWebSiteSchema, buildPersonSchema, buildIntroVideoSchema } from '@/lib/schema/builders'
import { AnswerSummary } from '@/components/ui/AnswerSummary'
import { HeroSection } from '@/components/sections/HeroSection'
import { ProjectDeckSection } from '@/components/sections/ProjectDeckSection'
import { FeaturedPosts } from '@/components/sections/FeaturedPosts'
import { ExtensionsBuild } from '@/components/sections/ExtensionsBuild'
import { WhatIDoBento } from '@/components/sections/WhatIDoBento'
import Link from 'next/link'
import { Reveal, Button, CardTilt } from '@/components/ui'
import { CopyEmail } from '@/components/ui/CopyEmail'
import { LabTeaser } from '@/components/lab/LabTeaser'
import { siteConfig } from '@/content/metadata/site.config'
import { extensions } from '@/content/metadata/extensions'
import { Icon } from '@/components/icons/Icon'
import { IntroVideo } from '@/components/ui/IntroVideo'
import { getAllProjects, getFeaturedProjects } from '@/lib/markdown/projects'
import { getAllPosts, getFeaturedPosts } from '@/lib/markdown/blog'

// Home metadata — canonical is deliberately omitted so it defaults to the site
// root with no trailing slash.
//
// The title leads with the person, not the brand: "DevStash" collides with
// devstash.dev and an unrelated GitHub project of the same name, while
// "Adesh Shukla — Frontend Developer" is the query a recruiter actually types.
// The old title ("DevStash — Modern Developer Ecosystem") targeted a phrase
// with no real search demand and rendered the brand name twice.
export const metadata: Metadata = buildMetadata({
  title: 'Adesh Shukla — Front-End Developer, India',
  description:
    'Front-end developer in India building fast, accessible websites and conversion-focused landing pages, plus free tools and VS Code extensions for developers.',
})

export default function HomePage() {
  // Prefer featured items; gracefully fall back to the latest if none flagged.
  const featuredProjects = getFeaturedProjects(6)
  const projects = featuredProjects.length > 0 ? featuredProjects : getAllProjects().slice(0, 6)

  // FeaturedPosts renders up to 4, but only 2 posts are flagged `featured`, so
  // the homepage was linking to 2 of 20 posts. The old fallback only triggered
  // when NOTHING was flagged, so a partial set stayed partial. Top up with the
  // most recent unflagged posts instead: the homepage is the site's highest-
  // authority page, and every extra outbound link from it is a crawl path into
  // a post that currently has almost no internal links pointing at it.
  const HOMEPAGE_POST_COUNT = 4
  const featuredPosts = getFeaturedPosts(HOMEPAGE_POST_COUNT)
  const posts = [
    ...featuredPosts,
    ...getAllPosts().filter((p) => !featuredPosts.some((f) => f.slug === p.slug)),
  ].slice(0, HOMEPAGE_POST_COUNT)

  return (
    <>
      <JsonLd data={buildWebSiteSchema()} />
      <JsonLd data={buildPersonSchema()} />
      <JsonLd data={buildIntroVideoSchema()} />

      {/* Hero */}
      <HeroSection />

      <AnswerSummary
        question="What does Adesh Shukla do?"
        facts={[
          { label: 'Open to roles and freelance' },
          { label: 'Replies in 24 hours' },
          { label: 'See the projects', href: '/projects' },
        ]}
        className="border-t"
      >
        Adesh Shukla is a front-end developer in India who builds fast, accessible websites and
        conversion-focused landing pages with React, Next.js and plain HTML and CSS, plus free tools
        and VS Code extensions for developers. He is available now for frontend roles and freelance
        projects, and replies within 24 hours.
      </AnswerSummary>

      {/* Featured projects as a draggable, flippable deck (links to /projects).
          Straight after the hero: proof before claims, and the page's one
          signature interaction is the first thing a visitor can touch. */}
      <ProjectDeckSection projects={projects} />

      {/* What I do — the claims, each linked to the projects that prove it */}
      <Reveal>
        <WhatIDoBento />
      </Reveal>

      {/* The work above, narrated in 80 seconds. Click-to-load: only the poster ships with the page. */}
      <Reveal>
        <section
          className="border-ds-border cv-auto border-t py-16"
          aria-labelledby="home-video-heading"
        >
          <div className="mx-auto max-w-4xl px-6">
            <h2
              id="home-video-heading"
              className="text-ds-text text-3xl font-bold tracking-tight sm:text-4xl"
            >
              The work, in 80 seconds
            </h2>
            <p className="text-ds-muted mt-3 mb-8 leading-relaxed">
              A narrated tour of the projects above — what each one does and why it was built.
            </p>
            <IntroVideo />
          </div>
        </section>
      </Reveal>

      {/* Latest writing (renders nothing if there are no posts) — cards reveal individually */}
      <FeaturedPosts posts={posts} />

      {/* Lab teaser — surfaces the interactive demos (the strongest differentiator) */}
      <Reveal>
        <section className="border-ds-border cv-auto border-t py-20">
          <div className="max-w-site mx-auto px-6">
            <CardTilt>
              <Link
                href="/lab"
                className="group focus-visible:ring-ds-accent focus-visible:ring-offset-ds-bg block rounded-2xl focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <div className="border-ds-border bg-ds-surface card-spotlight card-glow grid items-center gap-8 rounded-2xl border p-4 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
                  <div>
                    <p className="text-ds-accent font-mono text-sm">{'// lab'}</p>
                    <h2 className="text-ds-text mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                      Play with what I&apos;ve built
                    </h2>
                    <p className="text-ds-muted mt-3 max-w-xl leading-relaxed">
                      An AI content pipeline, CSS and SVG generators, a meta tag previewer, a UTM
                      builder and more. Free to use, no signup.
                    </p>
                    <span className="keycap bg-ds-cta mt-6 inline-flex min-h-12 items-center rounded-xl px-6 text-[15px] font-semibold text-white [--edge:var(--color-ds-cta-edge)]">
                      Explore the Lab →
                    </span>
                  </div>
                  <LabTeaser />
                </div>
              </Link>
            </CardTilt>
          </div>
        </section>
      </Reveal>

      {/* VS Code extensions, shown working. Also the home page's link to /extensions. */}
      <Reveal>
        <ExtensionsBuild
          looks={extensions.map(({ slug, name, windowsOnly, flavour, accent }) => ({
            slug,
            name,
            windowsOnly,
            flavour,
            accent,
          }))}
        />
      </Reveal>

      {/* Testimonials: built (components/sections/Testimonials.tsx +
          components/ui/TestimonialsCarousel.tsx), self-gates on real quotes in
          content/testimonials/testimonials.json. Not wired in for now per
          Adesh — component kept for later, not deleted. */}

      {/* Closing CTA */}
      <Reveal>
        <section className="border-ds-border bg-ds-surface cv-auto border-t py-20">
          <div className="mx-auto max-w-3xl px-6 text-center">
            <h2 className="text-ds-text text-3xl font-bold tracking-tight sm:text-4xl">
              Let&apos;s build something
            </h2>
            <p className="text-ds-muted mt-3 text-lg">
              Available now for frontend roles and freelance projects. Have a project, a role, or
              just a question? I&apos;d love to hear about it.
            </p>
            <p className="text-ds-muted mt-5 flex items-start gap-2 font-mono text-xs">
              <span
                className="bg-ds-success mt-1 h-2 w-2 shrink-0 rounded-full"
                aria-hidden="true"
              />
              Open to roles and freelance · I aim to reply within 24 hours
            </p>
            <p className="text-ds-muted mt-4 text-sm">
              Need a custom website, a landing page or a faster site?{' '}
              <Link href="/services" className="text-ds-accent underline-offset-4 hover:underline">
                Hire a freelance frontend developer in India
              </Link>
              .
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button href="/contact" size="lg" className="font-semibold">
                Get in touch
              </Button>
              <Button
                href="/resume-adesh-shukla.pdf"
                download
                data-analytics-event="cv_viewed"
                variant="resume"
                size="lg"
                iconRight={<Icon name="download" className="h-4 w-4" />}
              >
                Download résumé
              </Button>
              <CopyEmail email={siteConfig.author.email} />
            </div>
          </div>
        </section>
      </Reveal>
    </>
  )
}

// Re-render daily so a post scheduled for today (future createdAt, see
// lib/markdown/schedule.ts) appears without a redeploy.
export const revalidate = 86400
