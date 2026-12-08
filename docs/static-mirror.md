# Static mirror: a free second home for the site

`pnpm build:mirror` builds this same repo as plain HTML in `out/`. Any static host can serve
it. It exists for the case where Vercel is unavailable (account paused, limits, outage).

## What works and what does not

| Works                                                                    | Does not work (needs a server)                                         |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| Every page, blog (all posts on one list), projects, extensions, services | Contact form (the page shows an email link instead)                    |
| The browser-only Lab tools                                               | Lab tools that call a server (AI pipeline, page-image, robots checker) |
| Sitemap, robots.txt, RSS, redirects, security headers                    | Dynamic share images (`/api/og`), so link previews lose their image    |
| Light and dark theme, animations, search/filters in the browser          | Visit tracking, `/admin`, blog filter and page URLs with `?query`      |

## Deploy on Cloudflare Pages (free)

1. Cloudflare dashboard, Workers & Pages, Create, Pages, Connect to Git, pick the repo.
2. Production branch: `dev` (so nothing has to be merged into `main`).
3. Build command: `pnpm build:mirror`. Build output directory: `out`.
4. Environment variables: `NODE_VERSION` = `22`, `NEXT_PUBLIC_SITE_URL` = `https://devstash.me`.
5. Save and deploy. Check it on the `*.pages.dev` address first.

## Point devstash.me at it (and back)

1. Screenshot your current DNS records for `devstash.me` first. These are what you restore.
2. Pages project, Custom domains, add `devstash.me` (and `www` if you use it). Cloudflare swaps
   the records for you. Remove the old Vercel records if it asks.
3. When Vercel works again: remove the custom domain from the Pages project and put the saved
   records back. The Pages project can stay as a free backup.

## Notes

- Same code, same content: edit once, both hosts get it.
- Canonical URLs always say `https://devstash.me`, so SEO is unaffected.
- The build hides `app/api` and `app/admin` for the duration (renamed to `_api`, `_admin`) and
  restores them afterwards, even if the build fails.
