import type { ReactNode } from 'react'

interface Props {
  /** The image as a data: URL. */
  src: string
  title: string
  subtitle: string
}

/** Chat and social apps cut a share image to about this shape, whatever size it was made at. */
const CROP = 'aspect-[1.91/1]'

function Card({ src, title, subtitle, small }: Props & { small?: boolean }) {
  return (
    <div className="border-ds-border bg-ds-surface overflow-hidden rounded-lg border">
      <div className={`${CROP} bg-ds-surface2 w-full overflow-hidden`}>
        {src && (
          // eslint-disable-next-line @next/next/no-img-element -- a data: URL made here, not a file next/image can optimise
          <img src={src} alt="" className="h-full w-full object-cover" />
        )}
      </div>
      <div className={small ? 'p-2' : 'p-3'}>
        <p className="text-ds-muted font-mono text-[13px] tracking-wide uppercase">yoursite.com</p>
        <p
          className={`text-ds-text mt-0.5 line-clamp-2 font-semibold ${small ? 'text-xs' : 'text-sm'}`}
        >
          {title || 'Your title goes here'}
        </p>
        {subtitle && (
          <p className={`text-ds-muted mt-0.5 line-clamp-2 ${small ? 'text-[13px]' : 'text-xs'}`}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}

/** A phone seen from the front: bezel, side buttons, camera island, status bar, a chat with the link in it. */
function Phone({ children }: { children: ReactNode }) {
  const side = 'bg-ds-border2 absolute w-[3px] rounded-full'
  return (
    <div className="relative">
      <span aria-hidden="true" className={`${side} top-[4.5rem] -left-[3px] h-7`} />
      <span aria-hidden="true" className={`${side} top-[7rem] -left-[3px] h-11`} />
      <span aria-hidden="true" className={`${side} top-[6rem] -right-[3px] h-14`} />
      <div className="border-ds-border2 bg-ds-bg overflow-hidden rounded-[2.25rem] border-[6px] shadow-[0_18px_40px_-18px_rgb(0_0_0/0.8)]">
        <div className="bg-ds-surface relative flex aspect-[9/17.5] flex-col">
          <div aria-hidden="true">
            <span className="absolute top-2 left-1/2 h-[18px] w-[4.5rem] -translate-x-1/2 rounded-full bg-black" />
            <div className="text-ds-text flex items-center justify-between px-5 pt-2.5 text-[13px] font-semibold">
              <span>9:41</span>
              <span className="flex items-center gap-1">
                <span className="flex items-end gap-[2px]">
                  {[4, 6, 8, 10].map((h) => (
                    <span key={h} className="bg-ds-text w-[2px] rounded-sm" style={{ height: h }} />
                  ))}
                </span>
                <span className="border-ds-text/70 relative h-[9px] w-[18px] rounded-[3px] border">
                  <span className="bg-ds-text absolute inset-[1.5px] right-[4px] rounded-[1px]" />
                </span>
              </span>
            </div>
            <div className="border-ds-border text-ds-muted mt-4 border-b px-3 pb-2 text-center text-[13px]">
              Messages
            </div>
          </div>
          <div className="flex-1 px-3 pt-3">
            <div className="bg-ds-surface2 rounded-card w-[94%] rounded-tl-md p-1.5">
              {children}
            </div>
          </div>
          <div aria-hidden="true" className="px-3 pb-2">
            <div className="border-ds-border2 h-6 rounded-full border" />
            <div className="bg-ds-text/40 mx-auto mt-2 h-1 w-16 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}

/** The image as it looks in a link card on a computer and in a chat on a phone. */
export function OgPreviews(props: Props) {
  return (
    <div data-tour="shared" className="mt-4 flex flex-col gap-4">
      <h3 className="text-ds-text text-sm font-semibold">
        How it looks when someone shares a link
      </h3>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
        <figure>
          <figcaption className="text-ds-muted mb-1.5 text-xs">On a computer</figcaption>
          <div className="border-ds-border bg-ds-bg rounded-xl border p-3">
            <div className="mx-auto max-w-[26rem]">
              <Card {...props} />
            </div>
          </div>
        </figure>
        <figure className="mx-auto w-full max-w-[13.5rem] shrink-0 sm:mx-0">
          <figcaption className="text-ds-muted mb-1.5 text-xs">On a phone</figcaption>
          <Phone>
            <Card {...props} small />
          </Phone>
        </figure>
      </div>
      <p className="text-ds-muted text-xs leading-relaxed">
        Apps cut the image to about 1.91 : 1 from the middle, so a square or tall image loses its
        top and bottom here. Each app crops a little differently, so keep important words away from
        the edges.
      </p>
    </div>
  )
}
