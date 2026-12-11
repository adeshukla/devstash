import type { CSSProperties } from 'react'
import { projectBrand } from '@/components/icons/ProjectMark'
import { ToolArt, hasToolArt } from '@/components/lab/ToolArt'
import { ProjectScene, hasProjectScene } from './ProjectScenes'
import './AnimatedCover.css'

// The brand cover (project colour tinted into the card surface) showing the
// product in use, and the project's own facts as chips. Lab tools show their own
// picture; anything else falls back to its mark. Fills its parent's height.
// Server Component: pure CSS, no client JS.

export function AnimatedCover({ slug, stats = [] }: { slug: string; stats?: string[] }) {
  const { color, Mark } = projectBrand(slug)
  const art = hasToolArt(slug)
  return (
    <div
      aria-hidden="true"
      className="ac select-none"
      style={{ '--brand': color } as CSSProperties}
    >
      {art ? (
        <span className="ac-art">
          <ToolArt slug={slug} />
        </span>
      ) : hasProjectScene(slug) ? (
        <ProjectScene slug={slug} />
      ) : (
        <span className="ac-big p lift">
          <Mark />
        </span>
      )}
      {stats.length > 0 && (
        <div className="ac-stats">
          {stats.map((s) => (
            <span key={s} className="ac-stat">
              {s}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
