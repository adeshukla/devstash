// components/blog/MDXComponents.tsx
import Image from 'next/image'
import Link from 'next/link'
import type { MDXComponents } from 'mdx/types'
import { ImageGallery } from '@/components/ui'
import { CopyCodeButton } from '@/components/blog/CopyCodeButton'
import { cn } from '@/lib/utils/cn'

// ─── Callout ────────────────────────────────────────────────────────────────

interface CalloutProps {
  type?: 'info' | 'warning' | 'tip' | 'danger'
  title?: string
  children: React.ReactNode
}

// Line icons (24x24, stroke) so callouts don't depend on emoji rendering.
const CALLOUT_ICON: Record<NonNullable<CalloutProps['type']>, string> = {
  info: 'M12 16v-4M12 8h.01M22 12a10 10 0 11-20 0 10 10 0 0120 0z',
  warning:
    'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
  tip: 'M9 18h6M10 22h4M12 2a7 7 0 00-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0012 2z',
  danger: 'M7.9 2h8.2L22 7.9v8.2L16.1 22H7.9L2 16.1V7.9L7.9 2zM12 8v4M12 16h.01',
}

function Callout({ type = 'info', title, children }: CalloutProps) {
  const config = {
    info: { border: 'border-ds-accent', bg: 'bg-ds-accent/5', text: 'text-ds-accent' },
    warning: { border: 'border-ds-warning', bg: 'bg-ds-warning/5', text: 'text-ds-warning' },
    tip: { border: 'border-ds-success', bg: 'bg-ds-success/5', text: 'text-ds-success' },
    danger: { border: 'border-ds-error', bg: 'bg-ds-error/5', text: 'text-ds-error' },
  }
  const { border, bg, text } = config[type]

  return (
    <div
      className={cn(
        'my-6 rounded-lg border-l-4 p-4 transition-colors',
        'hover:bg-ds-surface2',
        border,
        bg
      )}
    >
      {title && (
        <p className="text-ds-text mb-1 flex items-center gap-2 font-semibold">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={cn('h-4 w-4 shrink-0', text)}
          >
            <path d={CALLOUT_ICON[type]} />
          </svg>
          {title}
        </p>
      )}
      <div className="text-ds-muted text-sm [&>p]:mb-0">{children}</div>
    </div>
  )
}

// ─── MDX Component Map ───────────────────────────────────────────────────────

export const mdxComponents: MDXComponents = {
  // Headings — scroll-mt-24 accounts for sticky navbar height
  h1: ({ children }) => (
    <h1 className="text-ds-text mt-10 mb-6 font-sans text-3xl font-bold tracking-tight">
      {children}
    </h1>
  ),
  h2: ({ children, id }) => (
    <h2
      id={id}
      className="text-ds-text mt-10 mb-4 scroll-mt-24 font-sans text-xl font-semibold text-balance sm:text-2xl [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[0.78em] [&_code]:[overflow-wrap:normal] [&_code]:whitespace-nowrap"
    >
      <a href={`#${id}`} className="group hover:text-ds-accent no-underline transition-colors">
        {children}
        <span className="text-ds-muted ml-2 text-base font-normal opacity-0 transition-opacity select-none group-hover:opacity-100">
          #
        </span>
      </a>
    </h2>
  ),
  h3: ({ children, id }) => (
    <h3
      id={id}
      className="text-ds-text mt-8 mb-3 scroll-mt-24 font-sans text-lg font-semibold text-balance sm:text-xl [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[0.78em] [&_code]:[overflow-wrap:normal] [&_code]:whitespace-nowrap"
    >
      <a href={`#${id}`} className="group hover:text-ds-accent no-underline transition-colors">
        {children}
        <span className="text-ds-muted ml-2 text-sm font-normal opacity-0 transition-opacity select-none group-hover:opacity-100">
          #
        </span>
      </a>
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="text-ds-text mt-6 mb-2 font-sans text-lg font-semibold">{children}</h4>
  ),

  // Body
  p: ({ children }) => <p className="text-ds-muted mb-4 leading-7">{children}</p>,

  // Links
  a: ({ href, children }) => {
    const isExternal = href?.startsWith('http') || href?.startsWith('//')
    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-ds-accent hover:text-ds-accent/80 underline underline-offset-4 transition-colors"
        >
          {children}
        </a>
      )
    }
    return (
      <Link
        href={href ?? '#'}
        className="text-ds-accent hover:text-ds-accent/80 underline underline-offset-4 transition-colors"
      >
        {children}
      </Link>
    )
  },

  // Inline code — rehype-pretty-code handles fenced blocks; this handles `backticks`.
  // overflow-wrap:anywhere — inline code is often one long unbreakable token (a
  // function signature, a URL); without it, it forces horizontal overflow on
  // very narrow screens (caught by tests/qa/responsive.spec.ts at 200px).
  code: ({ children, className }) => {
    if (className) return <code className={className}>{children}</code>
    return (
      <code className="bg-ds-surface2 text-ds-accent-strong rounded px-1.5 py-0.5 font-mono text-[0.85em] [overflow-wrap:anywhere]">
        {children}
      </code>
    )
  },

  // Code block wrapper — rehype-pretty-code (configured with dual dark/light
  // themes in the blog post route) injects its own background/text color as
  // an inline style on <pre>, and a matching light-mode override lives in
  // globals.css ([data-theme='light'] pre[style]...). The wrapper must NOT
  // set its own bg-ds-* class here — that would create a seam between the
  // wrapper's background and the pre's own (theme-matched) background.
  pre: ({ children, ...props }) => (
    <div className="group border-ds-border relative my-6 overflow-hidden rounded-lg border">
      <CopyCodeButton />
      <pre {...props} className="overflow-x-auto p-4 text-sm leading-relaxed">
        {children}
      </pre>
    </div>
  ),

  // Blockquote
  blockquote: ({ children }) => (
    <blockquote className="border-ds-accent text-ds-muted my-6 border-l-4 pl-5 italic [&>p]:mb-2">
      {children}
    </blockquote>
  ),

  // Lists
  ul: ({ children }) => (
    <ul className="text-ds-muted my-4 list-disc space-y-1.5 pl-6">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="text-ds-muted my-4 list-decimal space-y-1.5 pl-6">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-7">{children}</li>,

  // Divider
  hr: () => <hr className="border-ds-border my-10" />,

  // Tables
  table: ({ children }) => (
    <div
      className="border-ds-border my-6 overflow-x-auto rounded-lg border"
      // Soft edge shadows that appear only on the side with more columns to scroll to.
      style={{
        background:
          'linear-gradient(to right, var(--color-ds-bg) 30%, transparent) 0 0 / 40px 100% no-repeat local, linear-gradient(to left, var(--color-ds-bg) 30%, transparent) 100% 0 / 40px 100% no-repeat local, linear-gradient(to right, rgb(0 0 0 / 0.35), transparent) 0 0 / 14px 100% no-repeat scroll, linear-gradient(to left, rgb(0 0 0 / 0.35), transparent) 100% 0 / 14px 100% no-repeat scroll',
      }}
    >
      {/* Only the last ROW loses its bottom border, not the last cell of every row. */}
      <table className="w-full min-w-[30rem] border-collapse text-sm [&_tbody_tr:last-child_td]:border-b-0">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-ds-surface2">{children}</thead>,
  // globals.css sets overflow-wrap: anywhere on td/th so long URLs cannot widen the page. In a
  // table that already scrolls sideways it just splits ordinary words ("conte-nt") on a phone,
  // so cells keep their words whole and a narrow screen scrolls the table instead.
  th: ({ children }) => (
    <th className="border-ds-border text-ds-text border-b px-3 py-2.5 text-left font-semibold [overflow-wrap:normal] sm:px-4 sm:py-3">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-ds-border text-ds-muted border-b px-3 py-2.5 [overflow-wrap:normal] sm:px-4 sm:py-3">
      {children}
    </td>
  ),

  // Images
  img: ({ src, alt }) => {
    if (!src) return null
    return (
      <figure className="my-8">
        <div className="border-ds-border overflow-hidden rounded-lg border">
          <Image
            src={src}
            alt={alt ?? ''}
            width={720}
            height={400}
            className="w-full object-cover transition-transform duration-200 hover:scale-[1.03]"
          />
        </div>
        {alt && <figcaption className="text-ds-muted mt-2 text-center text-sm">{alt}</figcaption>}
      </figure>
    )
  },

  // Custom Components
  Callout,
  ImageGallery,
}
