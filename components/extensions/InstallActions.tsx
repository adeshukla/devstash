import Link from 'next/link'
import { installUri, marketplaceUrl, openVsxUrl, type Extension } from '@/types/extension'

const key =
  'keycap inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors'

const outline = `${key} border-ds-border text-ds-muted hover:border-ds-accent/70 hover:text-ds-accent-strong border bg-transparent`

/** Install in VS Code (opens the editor on the extension) + Marketplace and Open VSX listings. */
export function InstallActions({
  ext,
  pageLink = false,
}: {
  ext: Pick<Extension, 'itemName' | 'slug'>
  /** Also link to the extension's own page (used inside the explorer). */
  pageLink?: boolean
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={installUri(ext)}
        data-analytics-event="resource_clicked"
        className={`${key} bg-ds-cta hover:bg-ds-cta-hover text-white [--edge:var(--color-ds-cta-edge)]`}
      >
        Install in VS Code
      </a>
      <a href={marketplaceUrl(ext)} target="_blank" rel="noopener noreferrer" className={outline}>
        View on Marketplace
      </a>
      <a href={openVsxUrl(ext)} target="_blank" rel="noopener noreferrer" className={outline}>
        Open VSX (Cursor, Windsurf)
      </a>
      {pageLink && (
        <Link
          href={`/extensions/${ext.slug}`}
          className="text-ds-muted hover:text-ds-accent-strong inline-flex items-center px-1 text-sm font-medium"
        >
          Full page →
        </Link>
      )}
    </div>
  )
}
