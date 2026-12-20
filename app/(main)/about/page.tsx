import { H1_DISPLAY } from '@/lib/utils/typography'
import type { Metadata } from 'next'
import Link from 'next/link'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildOgImageUrl } from '@/lib/seo/ogImage'
import { JsonLd } from '@/components/seo/JsonLd'
import { buildIntroVideoSchema, buildPersonSchema } from '@/lib/schema/builders'
import { stack } from '@/lib/site/stack'
import { Button, Reveal, AboutProfileCard } from '@/components/ui'
import { AnswerSummary } from '@/components/ui/AnswerSummary'
import { Icon, type IconName } from '@/components/icons/Icon'
import { TechStack } from '@/components/sections/TechStack'
import { IntroVideo } from '@/components/ui/IntroVideo'
import { CtaCard } from '@/components/sections/CtaCard'

const title = 'About Adesh Shukla — Front-End Developer'
const description =
  'Front-end developer in India: fast, accessible, conversion-focused pages, plus free developer tools and VS Code extensions. Open to roles and freelance work.'

export const metadata: Metadata = buildMetadata({
  title,
  description,
  canonical: '/about',
  ogImage: buildOgImageUrl({ title, description, type: 'website' }),
  // ogType 'profile' removed — MetadataOptions only supports 'website' | 'article'
})

// ─── Static data ──────────────────────────────────────────────────────────────

const TIMELINE = [
  {
    year: 'Jul 2021 – Nov 2026',
    // Matches the designation on Chetu's employment confirmation letter
    // (Senior UI Developer; joined 2021-07-22, last day 2026-11-30), so the site,
    // the résumé and Chetu's own record all say the same thing. The 4–5 months
    // as Team Lead are in the résumé bullets, not the title line.
    role: 'Senior UI Developer',
    company: 'Chetu India Pvt. Ltd.',
    desc: "Maintained the company's own website and built its campaign landing pages, designed to turn visitors into leads. Internal marketing web team: responsive CSS, accessibility and page speed. Last working day: 30 November 2026.",
  },
  {
    // Company name and dates aligned to docs/resume.html, which was rebuilt
    // from the original résumé PDF. This entry previously said "IS Global",
    // "Jul 2020 – Jun 2021", and claimed React — three separate ways for a
    // recruiter reading the site and the résumé side by side to see two
    // different histories.
    year: 'Feb 2020 – Jul 2021',
    role: 'Frontend Developer',
    company: 'IS Software Solutions Pvt. Ltd.',
    desc: 'Responsive pages and admin panel UIs with HTML, CSS, JavaScript and Bootstrap, plus WordPress template and layout work.',
  },
]

// Drawn icons, not emoji — emoji standing in for an icon system reads as
// unfinished next to the rest of the site's hand-drawn 24x24 stroke set.
const CURRENTLY: { icon: IconName; text: string }[] = [
  {
    icon: 'devtools',
    text: 'Building tools, automations and websites — Pare, Build Components and Praxis are live on their own subdomains',
  },
  {
    icon: 'frontend',
    text: 'Growing the Lab — free browser tools for UTM links, QR codes, share images and more',
  },
  { icon: 'editor', text: 'Publishing VS Code extensions for PHP, MySQL and live preview' },
  { icon: 'automation', text: 'Automating workflows with n8n and local LLMs (Ollama)' },
  {
    icon: 'career',
    text: 'Available now · frontend roles or freelance projects · remote worldwide, or hybrid in India',
  },
]

// ─── Page ─────────────────────────────────────────────────────────────────────

// Section heading used by every block below: mono index + title, and an
// optional one-line lede. Full site width (max-w-site), like the home page.
function SectionHead({ n, title, lede }: { n: string; title: string; lede?: string }) {
  return (
    <Reveal>
      <p className="text-ds-accent font-mono text-sm">{n} —</p>
      <h2 className="text-ds-text mt-2 text-[clamp(28px,3vw,40px)] leading-tight font-bold tracking-tight">
        {title}
      </h2>
      {lede && <p className="text-ds-muted mt-3 max-w-[60ch] leading-relaxed">{lede}</p>}
    </Reveal>
  )
}

/** A project on its own devstash.me subdomain: name as the link, host in the title. */
function SubLink({ host, children }: { host: string; children: React.ReactNode }) {
  return (
    <a
      href={`https://${host}`}
      title={host}
      className="text-ds-accent-strong decoration-ds-accent/40 hover:decoration-ds-accent underline underline-offset-2"
    >
      {children}
    </a>
  )
}

export default function AboutPage() {
  return (
    <>
      <JsonLd data={buildPersonSchema()} />
      <JsonLd data={buildIntroVideoSchema()} />

      <div>
        {/* ── Hero: the story on the left, the path as four steps on the right ── */}
        <section className="border-ds-border border-b pt-12 pb-14 sm:pt-20 sm:pb-16">
          <div className="max-w-site mx-auto grid grid-cols-1 items-center gap-12 px-6 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
            <div>
              <p className="text-ds-accent font-mono text-sm">{'// about'}</p>
              <h1 className={`${H1_DISPLAY} mt-3`}>Hey, I&apos;m Adesh.</h1>

              <p className="text-ds-text mt-5 max-w-[30ch] text-[clamp(20px,2vw,28px)] leading-snug font-semibold tracking-tight">
                Someone who checks the numbers, then builds the page.
              </p>

              <div className="text-ds-muted mt-6 flex max-w-[62ch] flex-col gap-4 text-base leading-relaxed sm:text-lg">
                <p>
                  I started in accounts — a CA student, then tax compliance. UX is what pulled me
                  toward the web: I tried designing in tools like Figma, and what came out was an
                  analyst and a front-end developer.
                </p>
                <p>
                  Six years on the web since, mostly landing pages — CSS, responsive layout, keeping
                  an older codebase alive, and fixing the accessibility and speed problems that show
                  up once a page is live. I was at Chetu India until 30 November 2026. Now I&apos;m
                  available straight away, and I keep building tools, automations and websites:
                  Pare, Build Components, Praxis, the free Lab and a set of VS Code extensions.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/projects">See my work</Button>
                <Button href="/contact" variant="outline">
                  Let&apos;s connect
                </Button>
              </div>
            </div>

            <div className="mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end">
              <AboutProfileCard />
            </div>
          </div>
        </section>

        <AnswerSummary
          question="Who is Adesh Shukla?"
          facts={[
            { label: 'Based in Ghaziabad, India' },
            { label: 'Available now' },
            { label: 'Résumé (PDF)', href: '/resume-adesh-shukla.pdf' },
          ]}
        >
          Adesh Shukla is a front-end developer in India. He spent six years on the web, most
          recently as a senior UI developer on Chetu India&apos;s marketing web team, maintaining
          the company&apos;s website and building its campaign landing pages to turn visitors into
          leads. He now builds tools, automations and websites, and is available for frontend roles
          and freelance projects.
        </AnswerSummary>

        {/* ── Intro video — click-to-load, so only the poster costs the page anything ── */}
        <section className="py-12 sm:py-20" aria-labelledby="intro-video-heading">
          <div className="max-w-site mx-auto grid grid-cols-1 items-center gap-10 px-6 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
            <Reveal>
              <p className="text-ds-accent font-mono text-sm">01 —</p>
              <h2
                id="intro-video-heading"
                className="text-ds-text mt-2 text-[clamp(28px,3vw,40px)] leading-tight font-bold tracking-tight"
              >
                The 80-second version
              </h2>
              <p className="text-ds-muted mt-3 max-w-[44ch] leading-relaxed">
                What I build, narrated — Pare, Build Components, Praxis, Motion Lab and the AI
                pipeline. Captions on, no autoplay.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <IntroVideo />
            </Reveal>
          </div>
        </section>

        {/* ── Skills: all five groups in one row on wide screens ── */}
        <section className="border-ds-border border-t py-12 sm:py-20">
          <div className="max-w-site mx-auto px-6">
            <SectionHead
              n="02"
              title="Tech I use"
              lede="Ordered by what I can defend in an interview, not by what looks impressive in a list."
            />
            <Reveal>
              <TechStack tailwindLabel={stack.tailwind} />
            </Reveal>
          </div>
        </section>

        {/* ── Experience + Currently, side by side ── */}
        <section className="border-ds-border border-t py-12 sm:py-20">
          <div className="max-w-site mx-auto grid grid-cols-1 gap-14 px-6 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
            <div>
              <SectionHead n="03" title="Experience" />
              <ol className="mt-10 flex flex-col">
                {TIMELINE.map((item, i) => (
                  <Reveal key={item.company} delay={i * 80} as="li" className="flex gap-6">
                    <div className="flex flex-col items-center">
                      <div className="relative mt-1.5 flex h-3 w-3 shrink-0 items-center justify-center">
                        <div className="bg-ds-accent ring-ds-bg relative h-3 w-3 rounded-full ring-4" />
                      </div>
                      {i < TIMELINE.length - 1 && (
                        <div className="from-ds-accent to-ds-purple mt-1 w-px flex-1 bg-gradient-to-b" />
                      )}
                    </div>
                    <div className="border-ds-border bg-ds-surface/60 rounded-card mb-6 flex-1 border p-5">
                      <p className="text-ds-muted font-mono text-xs">{item.year}</p>
                      <h3 className="text-ds-text mt-1 text-lg font-semibold">{item.role}</h3>
                      <p className="text-ds-accent-strong text-sm">{item.company}</p>
                      <p className="text-ds-muted mt-2 leading-relaxed">{item.desc}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </div>

            <div>
              <SectionHead n="04" title="Currently" />
              <ul className="mt-10 grid gap-3">
                {CURRENTLY.map(({ icon, text }, i) => (
                  <Reveal
                    key={text}
                    delay={i * 60}
                    as="li"
                    className="border-ds-border bg-ds-surface/60 rounded-card text-ds-muted flex items-start gap-3 border p-4"
                  >
                    <span
                      className="bg-ds-accent/10 text-ds-accent-strong flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg"
                      aria-hidden="true"
                    >
                      <Icon name={icon} className="h-4 w-4" />
                    </span>
                    <span className="pt-1 leading-relaxed">{text}</span>
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── What is DevStash ── plain, literal sentences on purpose: this is
            what an assistant quotes when asked "what is DevStash", and the
            name is shared with several unrelated products. */}
        <section className="border-ds-border border-t py-12 sm:py-20">
          <div className="max-w-site mx-auto grid grid-cols-1 gap-8 px-6 lg:grid-cols-[1fr_2fr] lg:gap-20">
            <SectionHead n="05" title="What is DevStash?" />
            <div className="text-ds-muted flex max-w-[70ch] flex-col gap-4 text-lg leading-relaxed">
              <p>
                DevStash (devstash.me) is the personal site of Adesh Shukla, a front-end developer
                in India. It holds his project case studies, a blog about frontend development,
                Next.js and workflow automation, and a set of free browser tools in the{' '}
                <Link
                  href="/lab"
                  className="text-ds-accent-strong decoration-ds-accent/40 hover:decoration-ds-accent underline underline-offset-2"
                >
                  Lab
                </Link>
                .
              </p>
              <p>
                Some of his projects run on their own subdomains of devstash.me:{' '}
                <SubLink host="pare.devstash.me">Pare</SubLink>, a browser-only asset optimizer;{' '}
                <SubLink host="build-components.devstash.me">Build Components</SubLink>,
                configurable UI components exported as plain code;{' '}
                <SubLink host="praxis.devstash.me">Praxis</SubLink>, frontend interview practice;
                and the <SubLink host="showcase.devstash.me">Motion Lab</SubLink>, animated landing
                pages built to a performance budget.
              </p>
              <p>
                DevStash is not connected to the other products that use the same name, such as
                devstash.io, devstash.app or devstash.dev.
              </p>
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="border-ds-border border-t py-12 sm:py-20">
          <div className="max-w-site mx-auto px-6">
            <Reveal>
              <CtaCard
                eyebrow="Available now · reply within 24 hours"
                title="Want to work together?"
                actions={
                  <>
                    <Button href="/contact" size="lg">
                      Contact me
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
                  </>
                }
              >
                Open to frontend roles and freelance projects. Send a line about what you are
                building.
              </CtaCard>
            </Reveal>
          </div>
        </section>
      </div>
    </>
  )
}

// Re-render daily so a post scheduled for today (future createdAt, see
// lib/markdown/schedule.ts) appears without a redeploy.
export const revalidate = 86400
