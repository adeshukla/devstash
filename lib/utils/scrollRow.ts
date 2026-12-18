/**
 * Phone accordions (Projects, Lab, Services): tapping a row collapses the detail that was open
 * above it, which makes the page jump and leaves the user mid-content. After the layout settles,
 * bring the tapped row to the top so the detail reads top to bottom. Phones/tablets only; the
 * wide layout has a side panel and needs no scroll.
 */
export function scrollRowToTop(el: HTMLElement) {
  if (typeof window === 'undefined' || !window.matchMedia('(max-width: 1023px)').matches) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // two frames: React commits the new open/closed state, then the browser lays it out
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      el.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
    )
  )
}
