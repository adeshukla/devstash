import Link from 'next/link'
import type { ReactNode } from 'react'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

// No Navbar/Footer — Lab tools are standalone pages. The way back is a normal
// in-flow link at the top, not a fixed pill: a fixed pill sat on top of content
// on narrow screens (it covered a heading at 300px). The tools share the site's saved theme;
// the toggle is here because someone who lands straight on a tool has no navbar to change it.
export default function LabLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <nav aria-label="Lab" className="bg-ds-bg flex items-center justify-between gap-3 px-6 pt-4">
        <Link
          href="/lab"
          className="border-ds-border bg-ds-surface text-ds-muted hover:border-ds-accent hover:text-ds-accent inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs transition-colors"
        >
          ← devstash.me/lab
        </Link>
        <ThemeToggle />
      </nav>
      {children}
    </>
  )
}
