// Turns a live, class-styled SVG into a file that looks the same anywhere: every paint value is
// written onto its element and the animations it uses travel with it.

const PAINT = [
  'fill',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'opacity',
  'fill-opacity',
  'stroke-opacity',
  'font-family',
  'font-size',
  'font-weight',
  'translate',
  'rotate',
  'scale',
]

/** Browsers report mixed colours as oklab(); other editors want rgba(). */
function plainColour() {
  const ctx = Object.assign(document.createElement('canvas'), {
    width: 1,
    height: 1,
  }).getContext('2d', { willReadFrequently: true })!
  const seen = new Map<string, string>()
  return (value: string) => {
    if (!/^(ok|lab|lch|color)/.test(value)) return value
    let out = seen.get(value)
    if (!out) {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = value
      ctx.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
      out = `rgba(${r},${g},${b},${+(a / 255).toFixed(3)})`
      seen.set(value, out)
    }
    return out
  }
}

function keyframes(names: Set<string>) {
  const found = new Map<string, string>()
  const walk = (rules: CSSRuleList) => {
    for (const rule of rules) {
      if (rule instanceof CSSKeyframesRule) {
        if (names.has(rule.name)) found.set(rule.name, rule.cssText)
      } else if ('cssRules' in rule) walk((rule as CSSGroupingRule).cssRules)
    }
  }
  for (const sheet of document.styleSheets) {
    try {
      walk(sheet.cssRules)
    } catch {
      // a sheet from another origin cannot be read, and holds none of ours
    }
  }
  return [...found.values()].join('')
}

export function exportSvg(
  svg: SVGSVGElement,
  width: number,
  height: number,
  motion: boolean,
  speed = 1
) {
  const live = [svg, ...svg.querySelectorAll<SVGElement>('*')]
  // read the animations first, then the resting values with animation switched off
  const moves = live.map((el) => {
    const s = getComputedStyle(el)
    return s.animationName === 'none' ? '' : s.animation
  })
  const lengths = live.map((el) => parseFloat(getComputedStyle(el).animationDuration))
  const names = new Set<string>()
  live.forEach((el, i) => {
    if (moves[i]) names.add(getComputedStyle(el).animationName)
  })
  const hold = document.createElement('style')
  hold.textContent = '[data-exporting],[data-exporting] *{animation:none!important}'
  document.head.append(hold)
  svg.setAttribute('data-exporting', '')

  const copy = svg.cloneNode(true) as SVGSVGElement
  const copies = [copy, ...copy.querySelectorAll<SVGElement>('*')]
  const colour = plainColour()
  live.forEach((el, i) => {
    const s = getComputedStyle(el)
    const parts = PAINT.map((p) => [p, s.getPropertyValue(p)])
      .filter(([, v]) => v && v !== 'none' && v !== 'normal')
      .map(([p, v]) =>
        // the site's fonts do not travel with the file, so end each stack with a generic one
        p === 'font-family' && !/(serif|monospace)$/.test(v)
          ? `${p}:${v}, ${/mono/i.test(v) ? 'monospace' : 'sans-serif'}`
          : `${p}:${colour(v)}`
      )
    // "none" matters for paint: an element without it would turn black
    for (const p of ['fill', 'stroke'])
      if (s.getPropertyValue(p) === 'none') parts.push(`${p}:none`)
    if (motion && moves[i])
      parts.push(
        `animation:${moves[i]}`,
        `animation-duration:${+(lengths[i] / speed).toFixed(2)}s`,
        `transform-origin:${s.transformOrigin}`,
        `transform-box:${s.getPropertyValue('transform-box')}`
      )
    copies[i].removeAttribute('class')
    // the style below carries the resolved font
    copies[i].removeAttribute('font-family')
    copies[i].removeAttribute('data-word')
    copies[i].setAttribute('style', parts.join(';'))
  })
  svg.removeAttribute('data-exporting')
  hold.remove()

  copy.removeAttribute('data-exporting')
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  copy.setAttribute('width', String(width))
  copy.setAttribute('height', String(height))
  if (motion) {
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
    style.textContent = `${keyframes(names)}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`
    copy.prepend(style)
  }
  return new XMLSerializer().serializeToString(copy)
}

export function svgToPng(svg: string, width: number, height: number) {
  return new Promise<Blob | null>((resolve) => {
    const img = new Image()
    img.onload = () => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height })
      canvas.getContext('2d')?.drawImage(img, 0, 0, width, height)
      canvas.toBlob(resolve, 'image/png')
    }
    img.onerror = () => resolve(null)
    // A data: URL, not blob: — the site's CSP does not allow blob: images.
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  })
}
