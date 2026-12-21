import type { Metadata } from 'next'
import { NotFoundScene } from '@/components/sections/NotFoundScene'
import { getNotFoundTiles } from '@/lib/markdown/notFoundTiles'

export const metadata: Metadata = { title: 'Page not found' }

// notFound() inside (main) already has the layout's navbar and footer; the root 404 adds its own
// navbar for URLs outside this group, so reusing it here showed two navbars.
export default function NotFound() {
  return (
    <div className="nf-page flex min-h-svh flex-col">
      <NotFoundScene tiles={getNotFoundTiles()} />
    </div>
  )
}
