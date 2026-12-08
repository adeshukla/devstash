// lib/utils/staticMirror.ts
//
// The "static mirror" is a second build of this same repo, `pnpm build:mirror`,
// that exports plain HTML to out/ so it can be hosted anywhere free (Cloudflare
// Pages) when Vercel is unavailable. It has no server: no /api routes, no
// request-time query strings. Code that needs either checks this flag.

export const IS_STATIC_MIRROR = process.env.STATIC_EXPORT === '1'

/** `searchParams` is request-time data; a static export has none, so it reads as empty. */
export async function readSearchParams<T extends object>(params: Promise<T>): Promise<Partial<T>> {
  return IS_STATIC_MIRROR ? {} : params
}
