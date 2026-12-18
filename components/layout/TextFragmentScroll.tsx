'use client'

import { useEffect } from 'react'

// Google links straight to the passage that answers a search (a "text
// fragment": #:~:text=...). The browser scrolls to it and highlights it, but
// Next's router then resets the page to the top while it hydrates. This puts
// the visitor back on the passage and highlights it. It only acts when the page
// was opened from such a link and is still at the top.
export function TextFragmentScroll() {
  useEffect(() => {
    const nav = performance.getEntriesByType('navigation')[0]
    const hash = nav?.name.split('#:~:')[1]
    const raw = hash?.split('&').find((p) => p.startsWith('text='))
    if (!raw || !('highlights' in CSS)) return

    // text=[prefix-,]start[,end][,-suffix]; only start (and end) are matched.
    const parts = raw
      .slice(5)
      .split(',')
      .map((p) => decodeURIComponent(p))
    const body = parts.filter((p, i) => !(i === 0 && p.endsWith('-') && parts.length > 1))
    const start = body[0]?.toLowerCase()
    const end = body.length > 1 && !body[1].startsWith('-') ? body[1].toLowerCase() : null
    if (!start) return

    const timer = window.setTimeout(() => {
      if (window.scrollY > 50) return // the browser already scrolled there
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const text = n.textContent?.toLowerCase() ?? ''
        const i = text.indexOf(start)
        if (i === -1 || !n.parentElement?.checkVisibility()) continue
        const j = end ? text.indexOf(end, i + start.length) : -1
        const range = document.createRange()
        range.setStart(n, i)
        range.setEnd(n, j === -1 ? i + start.length : j + (end?.length ?? 0))
        n.parentElement.scrollIntoView({ block: 'center' })
        CSS.highlights.set('text-fragment', new Highlight(range))
        const clear = () => CSS.highlights.delete('text-fragment')
        window.addEventListener('pointerdown', clear, { once: true })
        window.addEventListener('keydown', clear, { once: true })
        return
      }
    }, 250)
    return () => window.clearTimeout(timer)
  }, [])

  return null
}
