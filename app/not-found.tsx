import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { NotFoundScene } from '@/components/sections/NotFoundScene'
import { getNotFoundTiles } from '@/lib/markdown/notFoundTiles'

export const metadata: Metadata = { title: 'Page not found' }

// The root 404 sits outside the (main) layout, so it brings the real navbar itself.
export default function NotFound() {
  return (
    <>
      <Navbar />
      <main>
        <NotFoundScene tiles={getNotFoundTiles()} />
      </main>
    </>
  )
}
