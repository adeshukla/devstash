import { IS_STATIC_MIRROR } from '@/lib/utils/staticMirror'
import Link from 'next/link'
import { FaqSection } from '@/components/sections/FaqSection'
import { H1_DISPLAY } from '@/lib/utils/typography'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildOgImageUrl } from '@/lib/seo/ogImage'
import { siteConfig } from '@/content/metadata/site.config'
import { Breadcrumb } from '@/components/layout'
import { ContactForm } from '@/components/contact/ContactForm'
import { Reveal, Separator } from '@/components/ui'
import { Icon } from '@/components/icons/Icon'
import type { IconName } from '@/components/icons/Icon'

const title = 'Contact Adesh Shukla — Frontend Developer'
const description =
  'Get in touch with Adesh Shukla about frontend roles, freelance projects, or collaboration. Based in India, working remotely with teams and clients in the US and worldwide.'

export const metadata: Metadata = buildMetadata({
  title,
  description,
  canonical: '/contact',
  ogImage: buildOgImageUrl({ title, description, type: 'website' }),
})

// ─── Social links (single source: content/metadata/site.config.ts) ─────────────

const SOCIAL_LINKS: { label: string; href: string; handle: string; icon: IconName }[] = [
  {
    label: 'GitHub',
    href: siteConfig.author.github,
    handle: '@adeshukla',
    icon: 'github',
  },
  {
    label: 'LinkedIn',
    href: siteConfig.author.linkedin,
    handle: 'Adesh Shukla',
    icon: 'linkedin',
  },
  {
    label: 'Twitter / X',
    href: siteConfig.author.x,
    handle: '@adeshukla',
    icon: 'x',
  },
]

// ─── Page ─────────────────────────────────────────────────────────────────────

const FAQ = [
  {
    question: 'How quickly will I get a reply?',
    answer: 'I aim to reply within 24 hours.',
  },
  {
    question: 'What should I include in my message?',
    answer:
      'What you are building, who it is for, any deadline, and links to anything existing. That is enough for me to say whether it is a fit and what the next step is.',
  },
  {
    question: 'Do you work with teams outside India?',
    answer:
      'Yes. I am based in India and work remotely with US and international clients. Send a message with your time zone and we can agree on overlap hours.',
  },
]

export default function ContactPage() {
  return (
    <div>
      {/* ── Header ── */}
      {/* Breadcrumb handles its own buildBreadcrumbSchema JsonLd internally.
          Plain header, no background effects — same as every inner page. */}
      <section className="border-ds-border border-b py-16">
        <div className="max-w-site mx-auto px-6">
          <Breadcrumb
            items={[
              { name: 'Home', url: 'https://devstash.me' },
              { name: 'Contact', url: 'https://devstash.me/contact' },
            ]}
          />
          <h1 className={`${H1_DISPLAY} mt-6`}>Get in touch</h1>
          <p className="text-ds-muted mt-3 max-w-lg">
            Open to remote frontend roles worldwide (or hybrid in India), freelance projects, or
            just a chat about code, automation, or bikes.
          </p>
          <p className="text-ds-muted mt-3 text-sm">
            Not sure what to ask for?{' '}
            <Link
              href="/services"
              className="text-ds-accent underline underline-offset-4 hover:no-underline"
            >
              See what I offer →
            </Link>
          </p>
        </div>
      </section>

      {/* ── Two-column layout ── */}
      <section className="py-16">
        <div className="max-w-site mx-auto px-6">
          {/* The form comes first in the source, so phones/tablets (and
              keyboard / screen-reader users) reach it straight away — with
              the panel first it started ~1.7 screens down on a 375px phone.
              On desktop, lg:order-first puts the panel back in the left
              column. */}
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-3">
            {/* Form (right column on desktop) */}
            <Reveal className="lg:col-span-2">
              <p className="text-ds-muted mb-5 flex items-center gap-2 font-mono text-sm lg:hidden">
                <Icon name="clock" className="text-ds-accent h-4 w-4 flex-shrink-0" />I aim to reply
                within 24 hours.
              </p>
              {IS_STATIC_MIRROR ? (
                <div className="border-ds-border bg-ds-surface rounded-xl border p-6">
                  <p className="text-ds-text font-medium">The form is paused for now.</p>
                  <p className="text-ds-muted mt-2">
                    This copy of the site cannot send forms. Email{' '}
                    <a
                      className="text-ds-accent-strong underline underline-offset-4"
                      href={`mailto:${siteConfig.author.email}`}
                    >
                      {siteConfig.author.email}
                    </a>{' '}
                    directly and I will reply within 24 hours.
                  </p>
                </div>
              ) : (
                <ContactForm />
              )}
            </Reveal>

            {/* Meta info (left column on desktop) */}
            <Reveal as="aside" delay={80} className="lg:order-first lg:col-span-1">
              {/* A labelled info group, not a link — so no hover state */}
              <div className="border-ds-border bg-ds-surface rounded-card flex flex-col gap-8 border p-6 sm:p-8">
                {/* Response time */}
                <div>
                  <h2 className="text-ds-accent mb-2 flex items-center gap-2 font-mono text-sm font-medium">
                    <Icon name="clock" className="h-4 w-4 flex-shrink-0" />
                    Response time
                  </h2>
                  <p className="text-ds-muted text-sm">
                    I aim to reply within 24 hours. For urgent inquiries, DM me on LinkedIn.
                  </p>
                </div>

                {/* Location */}
                <div>
                  <h2 className="text-ds-accent mb-2 flex items-center gap-2 font-mono text-sm font-medium">
                    <Icon name="location" className="h-4 w-4 flex-shrink-0" />
                    Location
                  </h2>
                  <p className="text-ds-muted text-sm">
                    India — working remotely with teams and clients in the US and worldwide.
                  </p>
                </div>

                {/* Availability — same live-status ping the hero's
                    "Available for..." indicator and the About page's current
                    role use, so "actually open right now" reads the same
                    way everywhere it's said on the site. */}
                <div>
                  <h2 className="text-ds-accent mb-2 flex items-center gap-2 font-mono text-sm font-medium">
                    <Icon name="calendar" className="h-4 w-4 flex-shrink-0" />
                    Availability
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      <span className="bg-ds-success absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" />
                      <span className="bg-ds-success relative inline-flex h-2 w-2 rounded-full" />
                    </span>
                  </h2>
                  <p className="text-ds-muted text-sm">
                    Immediate to ~20 days notice. Open to contract and full-time.
                  </p>
                </div>

                <Separator />

                {/* Social links */}
                <div>
                  <h2 className="text-ds-accent mb-4 flex items-center gap-2 font-mono text-sm font-medium">
                    <Icon name="external-link" className="h-4 w-4 flex-shrink-0" />
                    Elsewhere
                  </h2>
                  <ul className="flex flex-col gap-3">
                    {SOCIAL_LINKS.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group text-ds-muted hover:text-ds-text flex items-center gap-3 text-sm transition-colors"
                        >
                          <span
                            className="border-ds-border bg-ds-surface2 text-ds-muted group-hover:border-ds-accent group-hover:text-ds-accent flex h-8 w-8 items-center justify-center rounded-lg border transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_8px_18px_-8px_color-mix(in_srgb,var(--color-ds-accent)_45%,transparent)]"
                            aria-hidden="true"
                          >
                            <Icon name={link.icon} className="h-4 w-4" />
                          </span>
                          <span className="flex flex-col">
                            <span className="text-ds-text font-medium">{link.label}</span>
                            <span className="text-ds-muted text-xs">{link.handle}</span>
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
      <FaqSection items={FAQ} intro="A few things people ask before they write." ask={false} />
    </div>
  )
}
