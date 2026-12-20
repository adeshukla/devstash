import { JsonLd } from '@/components/seo/JsonLd'
import { LabFaq } from '@/components/lab/LabFaq'
import { Button } from '@/components/ui'
import { CtaCard } from '@/components/sections/CtaCard'
import { siteConfig } from '@/content/metadata/site.config'
import { buildFAQSchema } from '@/lib/schema/builders'
import type { FAQItem } from '@/types/seo'

/**
 * Visible Q&A + matching FAQPage JSON-LD. The markup is only valid when the
 * same text is on the page, so both come from the one `items` array.
 */
export function FaqSection({
  items,
  title = 'Frequently asked questions',
  intro,
  ask = true,
}: {
  items: FAQItem[]
  title?: string
  intro?: string
  /** Show the "ask me directly" card. Off on the contact page itself. */
  ask?: boolean
}) {
  // Beside the heading on wide screens (sticky), under the list once it stacks.
  const askCard = (
    <CtaCard
      compact
      eyebrow="Reply within 24 hours"
      title="Your question not listed?"
      actions={
        <Button href="/contact" size="md">
          Ask a question →
        </Button>
      }
    >
      Ask it directly, or email{' '}
      <a
        href={`mailto:${siteConfig.author.email}`}
        className="text-ds-accent underline-offset-4 hover:underline"
      >
        {siteConfig.author.email}
      </a>
      .
    </CtaCard>
  )

  return (
    <section className="border-ds-border border-t py-12 sm:py-16 lg:py-20">
      <JsonLd data={buildFAQSchema(items)} />
      <div className="max-w-site mx-auto grid gap-10 px-6 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <p className="text-ds-accent font-mono text-sm">FAQ</p>
          <h2 className="text-ds-text mt-3 text-2xl font-bold tracking-tight [overflow-wrap:anywhere] sm:text-3xl">
            {title}
          </h2>
          {intro && <p className="text-ds-muted mt-3 max-w-md leading-relaxed">{intro}</p>}
          {ask && <div className="mt-8 hidden max-w-md lg:block">{askCard}</div>}
        </div>
        <div className="min-w-0">
          <LabFaq items={items} defaultOpen />
          {ask && <div className="mt-8 lg:hidden">{askCard}</div>}
        </div>
      </div>
    </section>
  )
}
