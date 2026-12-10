import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/layout'
import { ExtensionStudio } from '@/components/extensions/ExtensionStudio'
import { CtaBand } from '@/components/sections/CtaBand'
import { FaqSection } from '@/components/sections/FaqSection'
import { Reveal } from '@/components/ui'
import { PageFacts } from '@/components/ui/PageFacts'
import { JsonLd } from '@/components/seo/JsonLd'
import { InstallActions } from '@/components/extensions/InstallActions'
import { extensions, getExtension } from '@/content/metadata/extensions'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildItemListSchema } from '@/lib/schema/builders'
import { H1_DISPLAY } from '@/lib/utils/typography'

const title = 'VS Code Extensions: PHP, MySQL, Live Server'
const description =
  'Five VS Code extensions for local web development: a PHP server, local MySQL, live server with phone preview, a formatter and themes. Install in one click.'

export const metadata: Metadata = buildMetadata({
  title,
  description,
  canonical: '/extensions',
})

const FAQ = [
  {
    question: 'How do I install one of these extensions?',
    answer:
      'Press the Install in VS Code button, which opens the editor on the extension. Or search for the name in the Extensions view, or press Ctrl+P and run the ext install line shown next to each one.',
  },
  {
    question: 'Do they work on Windows, macOS and Linux?',
    answer:
      'PHP Server and Databases are Windows only for now. Live Server works on Windows and Linux for preview from anywhere, with macOS coming. Check each Marketplace page for current platform support.',
  },
  {
    question: 'Which ones are free and collect no telemetry?',
    answer:
      'The Live Server and Databases listings say they are free with no telemetry, and Databases is local only. Check each Marketplace listing for its current terms.',
  },
  {
    question: 'Are the previews on this page the real extensions?',
    answer:
      'No. The Try it panels are small illustrations of what each extension does, marked Illustrative. The colours, the QR pattern and the sample files are stand-ins. Install one to see the real thing.',
  },
]

export default function ExtensionsPage() {
  const php = getExtension('php-server')!
  const db = getExtension('databases')!
  return (
    <div>
      <JsonLd
        data={buildItemListSchema(
          extensions.map((e) => ({
            name: e.listingTitle,
            url: `https://devstash.me/extensions/${e.slug}`,
          }))
        )}
      />
      <section className="border-ds-border border-b py-16">
        <div className="max-w-site mx-auto px-6">
          <Breadcrumb
            items={[
              { name: 'Home', url: 'https://devstash.me' },
              { name: 'Extensions', url: 'https://devstash.me/extensions' },
            ]}
          />
          <h1 className={`${H1_DISPLAY} mt-6`}>Extensions</h1>
          <p className="text-ds-muted mt-3 max-w-xl">
            VS Code extensions I publish for local web development. Each one does a job that usually
            needs extra software, and runs inside the editor. Open one below and try it before you
            install.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <InstallActions ext={php} />
            <span className="text-ds-muted font-mono text-xs">
              PHP Server · Windows only for now
            </span>
          </div>
          <PageFacts
            items={[
              { value: extensions.length, label: 'VS Code extensions' },
              { value: 13, label: 'themes in one extension' },
              { value: 25, suffix: '+', label: 'languages formatted' },
            ]}
          />
        </div>
      </section>

      <section id="explorer" className="py-12 lg:py-16">
        <div className="max-w-site mx-auto px-6">
          <Reveal>
            <ExtensionStudio />
          </Reveal>
          <p className="text-ds-muted mt-4 font-mono text-xs">
            Tip: press <kbd className="border-ds-border2 rounded border px-1.5">/</kbd> to jump to
            any extension. Each has its own page too:{' '}
            {extensions.map((e, i) => (
              <span key={e.slug}>
                {i > 0 && ', '}
                <a
                  href={`/extensions/${e.slug}`}
                  className="text-ds-accent-strong underline underline-offset-4 hover:no-underline"
                >
                  {e.name}
                </a>
              </span>
            ))}
            .
          </p>
        </div>
      </section>

      <section className="border-ds-border border-t py-12" aria-labelledby="pair-heading">
        <div className="max-w-site mx-auto grid gap-8 px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
          <div>
            <h2 id="pair-heading" className="text-ds-text text-2xl font-bold tracking-tight">
              Building a PHP, WordPress or Laravel project?
            </h2>
            <p className="text-ds-muted mt-3 max-w-md">
              Install these two together. {php.name} runs the site at a .localhost address, and{' '}
              {db.name} starts a local MySQL and fills in the .env or wp-config.php after showing
              you the change. Both are Windows only for now.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[php, db].map((e) => (
              <div key={e.slug} className="border-ds-border bg-ds-surface rounded-xl border p-5">
                <h3 className="text-ds-text font-semibold">Stackfizz {e.name}</h3>
                <p className="text-ds-muted mt-1 mb-4 text-sm">{e.tagline}</p>
                <InstallActions ext={e} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <FaqSection items={FAQ} intro="Installing, platforms, and what the previews are." />
      <CtaBand
        title="Need a tool built for your workflow?"
        body="I build editor extensions, browser tools and websites. Tell me what is slowing your team down."
        secondary={{ label: 'See projects', href: '/projects' }}
      />
    </div>
  )
}
