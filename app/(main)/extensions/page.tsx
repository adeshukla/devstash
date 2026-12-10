import type { Metadata } from 'next'
import Link from 'next/link'
import { ExtensionDesk } from '@/components/extensions/ExtensionDesk'
import { ExtensionTile } from '@/components/extensions/ExtensionTile'
import { HeroMap } from '@/components/extensions/HeroMap'
import '@/components/extensions/showcase.css'
import { Breadcrumb } from '@/components/layout'
import { CtaBand } from '@/components/sections/CtaBand'
import { FaqSection } from '@/components/sections/FaqSection'
import { JsonLd } from '@/components/seo/JsonLd'
import { InstallActions } from '@/components/extensions/InstallActions'
import { extensions, getExtension } from '@/content/metadata/extensions'
import { installUri } from '@/types/extension'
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

const link = 'text-ds-accent-strong underline underline-offset-4 hover:no-underline'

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
    question: 'Are the videos on this page screen recordings?',
    answer:
      'No. The videos on this page are drawn animations of what each extension does, not screen recordings. The sample files, the data and the QR pattern are stand-ins. Install one to see the real thing.',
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
      <section className="border-ds-border border-b py-10 lg:py-14">
        <div className="max-w-site mx-auto px-6">
          <Breadcrumb
            items={[
              { name: 'Home', url: 'https://devstash.me' },
              { name: 'Extensions', url: 'https://devstash.me/extensions' },
            ]}
          />
          <div className="mt-6 grid items-center gap-8 lg:grid-cols-[5fr_7fr]">
            <div>
              <h1 className={H1_DISPLAY}>Local web work, without leaving VS Code.</h1>
              <p className="text-ds-muted mt-5 max-w-md text-lg">
                Stackfizz is five VS Code extensions: a PHP server, MySQL, live preview on your
                phone, a formatter and themes.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#watch"
                  className="keycap bg-ds-cta hover:bg-ds-cta-hover rounded-lg px-4 py-2.5 text-sm font-semibold text-white [--edge:var(--color-ds-cta-edge)]"
                >
                  Watch them work
                </a>
                <a
                  href={installUri(php)}
                  data-analytics-event="resource_clicked"
                  className="keycap border-ds-border text-ds-text hover:border-ds-accent rounded-lg border px-4 py-2.5 text-sm font-semibold"
                >
                  Install PHP Server
                </a>
                <span className="border-ds-warning/50 text-ds-warning rounded border px-1.5 font-mono text-[11px]">
                  PHP Server: Windows
                </span>
              </div>
              <p className="text-ds-muted mt-5 font-mono text-xs leading-relaxed">
                On the{' '}
                <a href="https://marketplace.visualstudio.com/publishers/devstash" className={link}>
                  VS Code Marketplace
                </a>{' '}
                and{' '}
                <a href="https://open-vsx.org/namespace/devstash" className={link}>
                  Open VSX
                </a>{' '}
                (Cursor, Windsurf, VSCodium)
              </p>
            </div>
            <HeroMap />
          </div>
        </div>
      </section>

      <section id="watch" className="relative scroll-mt-20 py-12 lg:py-16">
        {extensions.map((e) => (
          <span key={e.slug} id={`watch-${e.slug}`} className="absolute top-0 scroll-mt-20" />
        ))}
        <div className="max-w-site mx-auto px-6">
          <h2 className="text-ds-text text-3xl font-bold tracking-tight lg:text-4xl">
            What do you want to do?
          </h2>
          <ExtensionDesk />
        </div>
      </section>

      <section aria-labelledby="stop-heading" className="border-ds-border border-t py-14">
        <div className="max-w-site mx-auto px-6">
          <h2
            id="stop-heading"
            className="text-ds-text text-3xl font-bold tracking-tight lg:text-4xl"
          >
            What you can stop doing
          </h2>
          <ul className="mt-6">
            {extensions.map((e) => (
              <li
                key={e.slug}
                className="border-ds-border grid items-center gap-3 border-b py-5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-5"
              >
                <span className="sm:text-right">
                  <span
                    className="stop-old text-ds-muted inline-block text-xl font-semibold lg:text-3xl"
                    style={{ textDecorationColor: e.accent }}
                  >
                    <span className="sr-only">Instead of </span>
                    {e.replaces}
                    <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
                      <path
                        d="M1 6C25 1 45 10 62 4S88 7 99 3"
                        stroke={e.accent}
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  </span>
                </span>
                <span aria-hidden="true" className="text-ds-muted hidden text-3xl sm:block">
                  →
                </span>
                <Link
                  href={`/extensions/${e.slug}`}
                  className="text-ds-text hover:text-ds-accent-strong flex items-center gap-3 text-xl font-bold lg:text-3xl"
                >
                  <ExtensionTile ext={e} size={44} />
                  {e.name}
                </Link>
              </li>
            ))}
          </ul>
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

      <FaqSection items={FAQ} intro="Installing, platforms, and what the videos are." />
      <CtaBand
        title="Need a tool built for your workflow?"
        body="I build editor extensions, browser tools and websites. Tell me what is slowing your team down."
        secondary={{ label: 'See projects', href: '/projects' }}
      />
    </div>
  )
}
