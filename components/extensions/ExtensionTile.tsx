import { cn } from '@/lib/utils/cn'
import type { Extension } from '@/types/extension'

/** The extension's icon tile: a lettermark in the colours of the published icon. */
export function ExtensionTile({
  ext,
  size = 44,
  className,
}: {
  ext: Pick<Extension, 'glyph' | 'tile'>
  size?: number
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-[22%] font-mono font-bold',
        className
      )}
      style={{
        width: size,
        height: size,
        background: ext.tile.bg,
        color: ext.tile.fg,
        fontSize: size * 0.36,
        boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / 0.12)',
      }}
    >
      {ext.glyph}
    </span>
  )
}
