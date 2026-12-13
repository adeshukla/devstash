// The About hero's right-hand card: the portrait with name and role set into it,
// then the career path as four stops and Adesh's current status. Static on
// purpose: no interaction, nothing that moves. Every line is a fact Adesh has
// stated on the About page.

import Image from 'next/image'

const STEPS: { label: string; note: string }[] = [
  { label: 'Accounts', note: 'CA student, then tax compliance' },
  { label: 'UX', note: 'Pulled toward the web, tried Figma' },
  { label: 'Front-end', note: '200+ landing pages for US clients' },
  { label: 'Now', note: 'Building DevStash' },
]

export function AboutProfileCard() {
  return (
    <div className="relative">
      {/* Offset outline behind the card: a quiet second edge that gives it depth. */}
      <div
        aria-hidden="true"
        className="border-ds-border2 absolute inset-0 translate-x-3 translate-y-3 rounded-2xl border"
      />
      <div className="from-ds-accent/15 pointer-events-none absolute -inset-5 -z-10 rounded-full bg-gradient-to-br via-transparent to-transparent blur-2xl" />

      <div className="border-ds-border bg-ds-surface relative overflow-hidden rounded-2xl border shadow-2xl shadow-black/30">
        <div className="relative aspect-[16/11] w-full">
          <Image
            src="/images/about-portrait.webp"
            alt="Adesh Shukla"
            fill
            priority
            sizes="(min-width: 1024px) 440px, 100vw"
            className="object-cover object-[50%_16%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent"
          />
          <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-2 rounded-full bg-black/55 py-1 pr-3 pl-2.5 font-mono text-[11px] text-white backdrop-blur-sm">
            <span className="bg-ds-success h-2 w-2 rounded-full" aria-hidden="true" />
            immediate joiner
          </span>
          <div className="absolute right-4 bottom-3.5 left-4 flex items-end justify-between gap-3 text-white">
            <div>
              <p className="text-xl leading-tight font-semibold tracking-tight">Adesh Shukla</p>
              <p className="mt-0.5 font-mono text-xs text-white/80">UI developer</p>
            </div>
            <p className="font-mono text-xs text-white/80">Ghaziabad, India</p>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 ring-1 ring-white/10 ring-inset"
          />
        </div>

        <div className="px-5 pt-5 pb-5">
          <p className="text-ds-muted font-mono text-[11px] tracking-wide uppercase">
            {'// the path so far'}
          </p>
          <ol className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 min-[440px]:grid-cols-4 min-[440px]:gap-3">
            {STEPS.map((s, i) => {
              const now = i === STEPS.length - 1
              return (
                <li key={s.label} className="relative">
                  {i < STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="bg-ds-border2 absolute top-[5px] left-4 hidden h-px w-[calc(100%-0.25rem)] min-[440px]:block"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={`relative block h-[11px] w-[11px] rounded-full ${
                      now ? 'bg-ds-success ring-ds-success/25 ring-4' : 'bg-ds-accent'
                    }`}
                  />
                  <p
                    className={`mt-2.5 font-mono text-[11px] tracking-wide uppercase ${
                      now ? 'text-ds-text' : 'text-ds-muted'
                    }`}
                  >
                    {s.label}
                  </p>
                  <p className="text-ds-muted mt-1 text-xs leading-snug">{s.note}</p>
                </li>
              )
            })}
          </ol>
        </div>

        <div className="border-ds-border bg-ds-surface2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t px-5 py-3 text-sm">
          <span className="text-ds-text font-medium">Open to frontend roles</span>
          <span className="text-ds-muted">Remote worldwide, or hybrid in India</span>
        </div>
      </div>
    </div>
  )
}
