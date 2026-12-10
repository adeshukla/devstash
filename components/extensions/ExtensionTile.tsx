import Image from 'next/image'
import type { Extension } from '@/types/extension'

/** The extension's published icon (public/images/extensions/<slug>.png). */
export function ExtensionTile({
  ext,
  size = 44,
  className,
}: {
  ext: Pick<Extension, 'slug'>
  size?: number
  className?: string
}) {
  return (
    <Image
      src={`/images/extensions/${ext.slug}.png`}
      alt=""
      width={size}
      height={size}
      className={className ? `shrink-0 ${className}` : 'shrink-0'}
    />
  )
}
