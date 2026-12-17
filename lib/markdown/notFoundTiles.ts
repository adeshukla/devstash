// Server-only — reads content files. The tiles behind the 404 are real pages of the site,
// each in the colour it uses elsewhere: extension accent, project brand, blog category badge.
import { extensions } from '@/content/metadata/extensions'
import { projectBrand } from '@/components/icons/ProjectMark'
import { getAllProjects, projectPath } from '@/lib/markdown/projects'
import { getAllPosts } from '@/lib/markdown/blog'

export interface NotFoundTile {
  label: string
  title: string
  href: string
  /** Any CSS colour: a --color-ds-* token, a project brand, or an extension accent. */
  color: string
  /** Extension icon, when the page has one. */
  icon?: string
}

// Same mapping as BlogCard's CATEGORY_COLORS, as tokens so light theme still works.
const CATEGORY_COLOR: Record<string, string> = {
  automation: 'var(--color-ds-success)',
  frontend: 'var(--color-ds-accent)',
  performance: 'var(--color-ds-warning)',
  'ai-workflows': 'var(--color-ds-purple)',
}

export function getNotFoundTiles(): NotFoundTile[] {
  const projects = getAllProjects()
  const tiles: NotFoundTile[] = [
    ...extensions.map((e) => ({
      label: 'STACKFIZZ',
      title: e.name,
      href: `/extensions/${e.slug}`,
      color: e.accent,
      icon: `/images/extensions/${e.slug}.png`,
    })),
    ...projects
      .filter((p) => !p.labTool)
      .slice(0, 4)
      .map((p) => ({
        label: 'PROJECT',
        title: p.title,
        href: projectPath(p),
        color: projectBrand(p.slug).color,
      })),
    ...projects
      .filter((p) => p.labTool)
      .slice(0, 5)
      .map((p) => ({
        label: 'LAB TOOL',
        title: p.title,
        href: `/lab/${p.slug}`,
        color: 'var(--color-ds-accent)',
      })),
    ...getAllPosts()
      .slice(0, 6)
      .map((p) => ({
        label: p.category.replace('-', ' ').toUpperCase(),
        title: p.title,
        href: `/blog/${p.slug}`,
        color: CATEGORY_COLOR[p.category] ?? 'var(--color-ds-muted)',
      })),
    { label: 'PAGE', title: 'Services', href: '/services', color: 'var(--color-ds-purple)' },
    { label: 'PAGE', title: 'About', href: '/about', color: 'var(--color-ds-success)' },
    { label: 'PAGE', title: 'Contact', href: '/contact', color: 'var(--color-ds-success)' },
  ]
  return tiles
}
