'use client'

import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { Icon, type IconName } from '@/components/icons/Icon'
import { BrandLogo } from '@/components/ui/BrandLogo'
import { CardTilt } from '@/components/ui/CardTilt'
import { cn } from '@/lib/utils/cn'
import { Reveal } from '@/components/ui/Reveal'
import './CategoryIndex.css'

export interface IndexEntry {
  id: string
  title: string
  href: string
  /** Small mono line under the title — the source host, for example. */
  meta?: string
  paid?: boolean
  description: string
  /** Brand colour (hex) for the hover, or "mono" for black-and-white brands. Default: the site accent. */
  brand?: string
}

export interface IndexGroup {
  key: string
  label: string
  icon: IconName
  entries: IndexEntry[]
}

// "mono" brands (Vercel, Next.js, …) are black or white: use the text colour so
// they show in both themes.
const brandVar = (brand?: string) =>
  brand
    ? ({ '--brand': brand === 'mono' ? 'var(--color-ds-text)' : brand } as CSSProperties)
    : undefined

/**
 * The /resources and /tools body: one row per category at the full site width
 * — the category on the left (sticky on wide screens, so you always know which
 * group you are in), its entries as cards on the right. Replaced a single
 * 768px reading column that left most of a 1440px screen empty.
 */
const COLLAPSE_AT = 6

export function CategoryIndex({
  groups,
  slider = false,
  finder = false,
}: {
  groups: IndexGroup[]
  /** Phones only: each group's cards become a swipeable row instead of a tall column. */
  slider?: boolean
  /**
   * For long link lists (/resources): a search box, a sticky chip bar that jumps between
   * groups, compact rows on phones, and long groups folded to the first few with "Show all".
   */
  finder?: boolean
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const [current, setCurrent] = useState(groups[0]?.key)
  const q = query.trim().toLowerCase()

  const shown = useMemo(
    () =>
      groups
        .map((g) => ({
          ...g,
          entries: q
            ? g.entries.filter((e) =>
                `${e.title} ${e.meta ?? ''} ${e.description}`.toLowerCase().includes(q)
              )
            : g.entries,
        }))
        .filter((g) => g.entries.length > 0),
    [groups, q]
  )
  const total = shown.reduce((n, g) => n + g.entries.length, 0)

  // Highlight the chip of the group that is under the sticky bar.
  useEffect(() => {
    if (!finder) return
    const io = new IntersectionObserver(
      (list) => {
        for (const en of list) if (en.isIntersecting) setCurrent(en.target.id.replace('grp-', ''))
      },
      { rootMargin: '-120px 0px -65% 0px' }
    )
    document.querySelectorAll('[id^="grp-"]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [finder, shown])

  return (
    <div className="max-w-site mx-auto px-6">
      {finder && (
        <div className="bg-ds-bg/95 border-ds-border sticky top-[84px] z-20 mt-4 rounded-xl border px-3 py-3 shadow-sm backdrop-blur-md">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="-mx-3 flex [scrollbar-width:none] gap-2 overflow-x-auto px-3 pb-0.5 lg:hidden [&::-webkit-scrollbar]:hidden">
              {shown.map((g) => (
                <a
                  key={g.key}
                  href={`#grp-${g.key}`}
                  aria-current={current === g.key ? 'true' : undefined}
                  className={cn(
                    'shrink-0 rounded-full border px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors',
                    current === g.key
                      ? 'border-ds-accent text-ds-accent-strong bg-ds-accent/10'
                      : 'border-ds-border text-ds-muted'
                  )}
                >
                  {g.label} <span className="font-mono text-xs">{g.entries.length}</span>
                </a>
              ))}
            </div>
            <label className="relative block lg:w-80">
              <span className="sr-only">Search resources</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search docs, tools, topics…"
                autoComplete="off"
                className="border-ds-border bg-ds-surface2 text-ds-text placeholder:text-ds-muted focus:border-ds-accent w-full rounded-lg border py-2 pr-3.5 pl-3.5 text-sm outline-none"
              />
            </label>
          </div>
        </div>
      )}
      {finder && total === 0 && (
        <p className="text-ds-muted py-16 text-center">
          Nothing matches “{query}”.{' '}
          <button
            type="button"
            className="text-ds-accent underline underline-offset-4"
            onClick={() => setQuery('')}
          >
            Clear search
          </button>
        </p>
      )}
      {shown.map(({ key, label, icon, entries }) => (
        <section
          key={key}
          id={finder ? `grp-${key}` : undefined}
          aria-labelledby={`cat-${key}`}
          className={cn(
            'border-ds-border grid grid-cols-[minmax(0,1fr)] gap-5 border-t py-10 first:border-t-0 lg:grid-cols-[15rem_1fr] lg:gap-12',
            finder && 'scroll-mt-44 max-sm:gap-3 max-sm:py-6'
          )}
        >
          <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <h2
              id={`cat-${key}`}
              className="text-ds-text flex items-center gap-3 text-lg font-semibold"
            >
              <span className="bg-ds-accent/10 text-ds-accent-strong grid h-9 w-9 shrink-0 place-items-center rounded-lg">
                <Icon name={icon} className="h-4 w-4" />
              </span>
              <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
            </h2>
            <p className="text-ds-muted mt-2 font-mono text-xs">
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
            </p>
          </div>

          <ul
            className={
              slider
                ? 'snap-row sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:p-0 xl:grid-cols-3'
                : cn(
                    'grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 xl:grid-cols-3',
                    finder && 'max-sm:gap-2.5'
                  )
            }
          >
            {entries.map((e, i) => (
              <li
                key={e.id}
                className={cn(
                  slider ? 'snap-item flex sm:w-auto' : 'flex min-w-0',
                  // phones: long groups show the first few; a search shows everything it finds
                  finder && !q && !open[key] && i >= COLLAPSE_AT && 'max-sm:hidden'
                )}
              >
                <Reveal delay={(i % 3) * 60} className="flex w-full">
                  <CardTilt className="flex w-full">
                    <Link
                      href={e.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={brandVar(e.brand)}
                      className={cn(
                        'brand-card group border-ds-border bg-ds-surface focus-visible:ring-ds-accent focus-visible:ring-offset-ds-bg rounded-card flex w-full flex-col border p-5 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
                        finder && 'max-sm:p-3.5'
                      )}
                    >
                      <div className="flex items-start gap-3.5">
                        <BrandLogo id={e.id} title={e.title} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="text-ds-text font-semibold">{e.title}</h3>
                            <Icon
                              name="external-link"
                              className="brand-icon text-ds-muted mt-1 h-3.5 w-3.5 shrink-0"
                            />
                          </div>
                          {(e.meta || e.paid) && (
                            <p className="text-ds-muted mt-0.5 truncate font-mono text-xs">
                              {[e.meta, e.paid ? 'paid' : null].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>
                      </div>
                      <p
                        className={cn(
                          'text-ds-muted mt-3.5 text-sm leading-relaxed',
                          finder && 'max-sm:mt-2 max-sm:line-clamp-2 max-sm:text-[13px]'
                        )}
                      >
                        {e.description}
                      </p>
                    </Link>
                  </CardTilt>
                </Reveal>
              </li>
            ))}
          </ul>
          {finder && !q && entries.length > COLLAPSE_AT && (
            <button
              type="button"
              aria-expanded={!!open[key]}
              onClick={() => setOpen((o) => ({ ...o, [key]: !o[key] }))}
              className="border-ds-border text-ds-accent-strong w-full rounded-lg border py-2.5 text-sm sm:hidden"
            >
              {open[key] ? 'Show fewer' : `Show all ${entries.length}`}
            </button>
          )}
        </section>
      ))}
    </div>
  )
}
