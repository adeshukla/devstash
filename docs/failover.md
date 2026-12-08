# Automatic failover: Vercel first, Cloudflare Pages as backup

A Cloudflare Worker (`workers/failover/`) sits in front of devstash.me. Every request goes to
Vercel first. If Vercel answers 402 (account paused), any 5xx, or does not answer within 8
seconds, the page is served from the static mirror on Cloudflare Pages instead
(`pnpm build:mirror`, see `static-mirror.md`). Both update on every push because both build
from the same branch.

Only GET and HEAD for pages fail over. The contact form (POST) and `/api/*` get Vercel's own
answer, because a static copy cannot handle them. A normal 404 is passed through.

## Order of setup (do not skip ahead)

1. **Pages copy first.** Follow `static-mirror.md` up to "Check it on the `*.pages.dev` address".
   Note that address.
2. **Put the address in `workers/failover/wrangler.toml`** as `FALLBACK_ORIGIN` (replace
   `REPLACE-ME`). Commit.
3. **Proxy the domain.** Cloudflare DNS for devstash.me (and www): switch the record from grey
   cloud (DNS only) to orange cloud (proxied). SSL/TLS mode: **Full (strict)**.
   Check the site still loads normally on Vercel before going on.
4. **Deploy the Worker** (from `workers/failover`): `pnpm dlx wrangler login`, then
   `pnpm dlx wrangler deploy`. The login happens in your browser; nobody else needs a token.
5. **Drill (below)** before trusting it.

## Drill

1. In `wrangler.toml` uncomment `FORCE_FAILOVER = "1"`, deploy.
2. Open devstash.me. It should load, and the response header `x-served-by` should read
   `cloudflare-mirror` (browser dev tools, Network tab, click the first request).
3. Comment the line again, deploy. The header should disappear and Vercel serves the page.

## Turning it off

Cloudflare dashboard, Workers & Pages, `devstash-failover`, Settings, Triggers: delete the two
routes. Visitors then reach Vercel directly again. Switch the DNS records back to grey cloud if
you want the old setup.

## Known limits

- Worker free plan: 100,000 requests a day. Above that the Worker errors, which would take the
  site down even while Vercel is healthy. Watch the Worker's request graph at first.
- The proxy adds Cloudflare between visitors and Vercel (a few ms; Vercel sees Cloudflare IPs).
- While on the mirror: no contact form, no tracking, no dynamic share images, and the AI pipeline
  and a few Lab tools do not work.
