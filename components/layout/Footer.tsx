// components/layout/Footer.tsx
import Link from 'next/link'
import { siteConfig } from '@/content/metadata/site.config'
import { LogoMark } from '@/components/ui/LogoMark'
import { Icon } from '@/components/icons/Icon'
import type { IconName } from '@/components/icons/Icon'
import { FooterScene } from './FooterScene'
import { CookieSettingsButton } from './ConsentBanner'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Projects', href: '/projects' },
  { label: 'Lab', href: '/lab' },
  { label: 'Extensions', href: '/extensions' },
  { label: 'Blog', href: '/blog' },
  { label: 'Resources', href: '/resources' },
  { label: 'Tools', href: '/tools' },
  { label: 'Contact', href: '/contact' },
  { label: 'Services', href: '/services' },
  { label: 'For agencies', href: '/agencies' },
  { label: 'Uses', href: '/uses' },
]

const legalLinks = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Use', href: '/terms' },
]

const socialLinks: { label: string; href: string; icon: IconName }[] = [
  { label: 'GitHub', href: siteConfig.author.github, icon: 'github' },
  { label: 'LinkedIn', href: siteConfig.author.linkedin, icon: 'linkedin' },
  { label: 'Twitter / X', href: siteConfig.author.x, icon: 'x' },
]

// A hot cup with steam rising (the old ☕ emoji rendered differently on every
// OS and sat too small in this 12px line). Drawn on tokens so it repaints for
// light theme; the steam is CSS (.coffee-steam in globals.css), transform +
// opacity only, and stands still under reduced motion.
function CoffeeCup() {
  return (
    <svg
      viewBox="0 0 24 26"
      role="img"
      aria-label="coffee"
      className="mx-0.5 inline-block h-[22px] w-[20px] -translate-y-[3px] align-middle"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className="coffee-steam stroke-ds-muted" strokeWidth="1.7">
        <path d="M7.5 9.5c-1.4-1.5 1.4-2.5 0-4s1.4-2.3 0-3.6" />
        <path d="M11.5 9.5c-1.4-1.5 1.4-2.5 0-4s1.4-2.3 0-3.6" />
        <path d="M15.5 9.5c-1.4-1.5 1.4-2.5 0-4s1.4-2.3 0-3.6" />
      </g>
      <path
        d="M4 11.5h13.5v4.5a5 5 0 0 1-5 5h-3.5a5 5 0 0 1-5-5z"
        className="fill-ds-surface2 stroke-ds-text"
        strokeWidth="1.5"
      />
      <path d="M5.5 13.3h10.5" className="stroke-ds-warning" strokeWidth="1.6" />
      <path
        d="M17.5 13h1.3a2.6 2.6 0 0 1 0 5.2h-1.6"
        className="stroke-ds-text"
        strokeWidth="1.5"
      />
      <path d="M2.5 24h18.5" className="stroke-ds-text" strokeWidth="1.5" />
    </svg>
  )
}

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer
      className="bg-ds-surface cv-auto relative w-full overflow-hidden"
      aria-label="Site footer"
    >
      {/* Gradient hairline instead of a flat border-t — same accent→purple
          duo as the navbar's own top-of-page border, so the chrome reads as
          one system top and bottom instead of a plain rule closing it out. */}
      <div
        aria-hidden="true"
        className="from-ds-accent/40 via-ds-purple/40 absolute inset-x-0 top-0 h-px bg-gradient-to-r to-transparent"
      />

      <div className="max-w-site mx-auto px-4 pt-20 pb-8 sm:px-6">
        {/* Top row */}
        <div className="flex flex-col gap-10 md:grid md:grid-cols-[1.1fr_1fr_0.8fr] md:items-start md:gap-x-12 lg:gap-x-16">
          {/* Brand */}
          <div className="max-w-xs">
            <Link
              href="/"
              className="mb-4 inline-flex items-center gap-3 no-underline"
              aria-label="DevStash home"
            >
              {/* Same subtle mark glow as the navbar logo — kept consistent
                  across both ends of the page chrome. */}
              <span
                style={{
                  filter:
                    'drop-shadow(0 0 6px color-mix(in srgb, var(--color-ds-accent) 25%, transparent))',
                }}
              >
                <LogoMark size={38} />
              </span>
              <span
                className="text-ds-text text-[21px] leading-none font-bold"
                style={{ letterSpacing: '-0.04em' }}
              >
                <span className="text-ds-accent">Dev</span>Stash
              </span>
            </Link>
            <p className="text-ds-muted text-[14px] leading-[1.7]">
              Front-end developer building tools, automations and websites.
            </p>
            {/* Contact */}
            <address className="mt-4 not-italic">
              <a
                href={`mailto:${siteConfig.author.email}`}
                className="link-underline text-ds-muted hover:text-ds-accent inline-flex min-h-6 items-center font-mono text-[14px] transition-colors"
              >
                {siteConfig.author.email}
              </a>
            </address>
          </div>

          {/* Nav links */}
          <div>
            <p className="text-ds-accent mb-4 font-mono text-xs font-semibold tracking-widest uppercase">
              Navigation
            </p>
            <nav aria-label="Footer navigation">
              <ul className="m-0 grid list-none grid-cols-2 gap-x-8 gap-y-3.5 p-0">
                {navLinks.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="link-underline text-ds-muted hover:text-ds-text text-[14px] transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Social links */}
          <div>
            <p className="text-ds-accent mb-4 font-mono text-xs font-semibold tracking-widest uppercase">
              Connect
            </p>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {socialLinks.map(({ label, href, icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group text-ds-muted hover:text-ds-text flex items-center gap-3 text-[14px] transition-colors"
                  >
                    <span
                      className="border-ds-border bg-ds-bg/40 group-hover:border-ds-accent flex h-10 w-10 items-center justify-center rounded-lg border transition-[color,border-color,transform,box-shadow] duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_8px_18px_-6px_color-mix(in_srgb,var(--color-ds-accent)_45%,transparent),0_4px_12px_-6px_color-mix(in_srgb,var(--color-ds-purple)_40%,transparent)]"
                      aria-hidden="true"
                    >
                      <Icon name={icon} className="h-5 w-5" />
                    </span>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Closing band: the footer room, an animated night scene (FooterScene). */}
        <div className="border-ds-border mt-14 border-t pt-12">
          <p className="text-ds-accent font-mono text-xs tracking-widest uppercase">
            {'// end of page'}
          </p>
          <p className="text-ds-text mt-3 mb-8 text-2xl leading-tight font-bold tracking-tight sm:text-3xl">
            Thanks for scrolling all the way down.
          </p>
          <FooterScene />
        </div>

        {/* Bottom row */}
        <div className="border-ds-border mt-6 flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-ds-muted font-mono text-[13px]">
            © {year} {siteConfig.name} · crafted with <CoffeeCup /> in India
          </p>
          <nav aria-label="Legal links">
            <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
              {legalLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="link-underline text-ds-muted hover:text-ds-text inline-flex min-h-6 items-center font-mono text-[13px] whitespace-nowrap transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <CookieSettingsButton className="link-underline text-ds-muted hover:text-ds-text inline-flex min-h-6 items-center font-mono text-[13px] whitespace-nowrap transition-colors" />
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  )
}
