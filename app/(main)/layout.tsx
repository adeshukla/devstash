import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { TextFragmentScroll } from '@/components/layout/TextFragmentScroll'
import { ExitIntentOffer } from '@/components/layout/ExitIntentOffer'
import { SpeedInsights } from '@vercel/speed-insights/next'
import type { ReactNode } from 'react'

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="min-h-svh">{children}</main>
      <Footer />
      <TextFragmentScroll />
      <ExitIntentOffer />
      {/* Inject Speed Insights right before the closing body tag */}
      {/* The debug build it loads in dev is blocked by our CSP and fills the console */}
      {process.env.NODE_ENV === 'production' && <SpeedInsights />}
    </>
  )
}
