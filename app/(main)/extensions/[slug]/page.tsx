import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumb } from '@/components/layout'
import { CopyCommand } from '@/components/extensions/CopyCommand'
import { ExtensionDemoView } from '@/components/extensions/ExtensionDemos'
import { ExtensionTile } from '@/components/extensions/ExtensionTile'
import { InstallActions } from '@/components/extensions/InstallActions'
import { CtaBand } from '@/components/sections/CtaBand'
import { FaqSection } from '@/components/sections/FaqSection'
import { JsonLd } from '@/components/seo/JsonLd'
import { extensions, getExtension } from '@/content/metadata/extensions'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildExtensionSchema } from '@/lib/schema/builders'
import { H1_HEADLINE } from '@/lib/utils/typography'
import { marketplaceUrl } from '@/types/extension'

interface PageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return extensions.map((e) => ({ slug: e.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const ext = getExtension((await params).slug)
  if (!ext) return {}
  return buildMetadata({
    title: `Stackfizz ${ext.name}: VS Code Extension`,
    description: ext.metaDescription,
    canonical: `/extensions/${ext.slug}`,
  })
}

export default async function ExtensionPage({ params }: PageProps) {
  const ext = getExtension((await params).slug)
  if (!ext) notFound()
  const others = extensions.filter((e) => e.slug !== ext.slug)

  return (
    <div>
      <JsonLd
        data={buildExtensionSchema({
          slug: ext.slug,
          listingTitle: ext.listingTitle,
          summary: ext.summary,
          version: ext.version,
          marketplaceUrl: marketplaceUrl(ext),
        })}
      />
      <section className="border-ds-border border-b py-14">
        <div className="max-w-site mx-auto px-6">
          <Breadcrumb
            items={[
              { name: 'Home', url: 'https://devstash.me' },
              { name: 'Extensions', url: 'https://devstash.me/extensions' },
              { name: `Stackfizz ${ext.name}`, url: `https://devstash.me/extensions/${ext.slug}` },
            ]}
          />
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <ExtensionTile ext={ext} size={88} />
            <div className="min-w-0 flex-1">
              <h1 className={H1_HEADLINE}>Stackfizz {ext.name}</h1>
              <p className="text-ds-muted mt-2 max-w-2xl text-lg">{ext.tagline}</p>
              <p className="text-ds-muted mt-2 font-mono text-xs">
                VS Code extension · devstash · v{ext.version}
              </p>
            </div>
          </div>
          <div className="mt-8">
            <InstallActions ext={ext} />
          </div>
          <div className="mt-3 max-w-xl">
            <CopyCommand ext={ext} />
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-site mx-auto grid gap-12 px-6 lg:grid-cols-[5fr_7fr]">
          <div>
            <h2 className="text-ds-text text-2xl font-bold tracking-tight">What it does</h2>
            <p className="text-ds-muted mt-3 leading-relaxed">{ext.summary}</p>
            <ul className="mt-6 flex flex-col gap-3">
              {ext.features.map((f) => (
                <li key={f} className="text-ds-text flex gap-3 leading-relaxed">
                  <span className="text-ds-success mt-0.5" aria-hidden="true">
                    ✓
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            {ext.limits?.map((l) => (
              <p
                key={l}
                className="border-ds-warning/40 bg-ds-warning/10 text-ds-text mt-5 rounded-lg border px-4 py-3 text-sm"
              >
                {l}
              </p>
            ))}
          </div>
          <div>
            <h2 className="text-ds-text mb-4 text-2xl font-bold tracking-tight">Try it</h2>
            <ExtensionDemoView demo={ext.demo} />
          </div>
        </div>
      </section>

      <section className="border-ds-border border-t py-12">
        <div className="max-w-site mx-auto px-6">
          <h2 className="text-ds-text text-xl font-bold tracking-tight">More extensions</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((e) => (
              <li key={e.slug}>
                <Link
                  href={`/extensions/${e.slug}`}
                  className="border-ds-border bg-ds-surface hover:border-ds-accent/60 flex items-center gap-3 rounded-xl border p-3 transition-colors"
                >
                  <ExtensionTile ext={e} size={40} />
                  <span className="text-ds-text text-sm font-medium">Stackfizz {e.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FaqSection items={ext.faqs} title={`About Stackfizz ${ext.name}`} ask={false} />
      <CtaBand
        title="Need a tool built for your workflow?"
        body="I build editor extensions, browser tools and websites. Tell me what is slowing your team down."
        secondary={{ label: 'All extensions', href: '/extensions' }}
      />
    </div>
  )
}
