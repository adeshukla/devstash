import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { NotFoundScene } from '@/components/sections/NotFoundScene'
import { getNotFoundTiles } from '@/lib/markdown/notFoundTiles'

export const metadata: Metadata = { title: 'Page not found' }

// The root 404 sits outside the (main) layout, so it brings the real navbar itself.
export default function NotFound() {
  return (
    // One screen: navbar + scene fill the viewport exactly, so phones don't scroll.
    <div className="nf-page flex min-h-svh flex-col">
      <Navbar />
      <main className="flex min-h-0 flex-1 flex-col">
        <NotFoundScene tiles={getNotFoundTiles()} />
      </main>
    </div>
  )
}
