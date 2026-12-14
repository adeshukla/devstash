# Low-level design: components, tokens and behaviour

Implementation-level spec taken from `components/ui/*` and `app/globals.css`. If code and this file differ, the code wins; fix this file.

## 1. Token to class map

| Need                     | Tailwind class                                   | Never                                 |
| ------------------------ | ------------------------------------------------ | ------------------------------------- |
| Page background          | `bg-ds-bg`                                       | `#0b0f19`, `bg-slate-900`             |
| Card / panel             | `bg-ds-surface border border-ds-border`          | custom greys                          |
| Input / title bar        | `bg-ds-surface2`                                 |                                       |
| Primary / secondary text | `text-ds-text` / `text-ds-muted`                 | `text-gray-400`                       |
| Link / highlight         | `text-ds-accent`                                 |                                       |
| Accent text on a tint    | `text-ds-accent-strong`                          | `text-ds-accent` on `bg-ds-accent/10` |
| Solid primary button     | `bg-ds-cta hover:bg-ds-cta-hover`                | `bg-ds-accent`                        |
| Divider                  | `border-ds-border`; stronger `border-ds-border2` |                                       |
| Card radius              | `rounded-card` (16px)                            | `rounded-2xl` by habit                |
| Pill                     | `rounded-[--radius-pill]`                        |                                       |
| Wide container           | `max-w-site` (88rem)                             | `max-w-6xl` for home / nav / footer   |

## 2. Button (`components/ui/Button.tsx`)

Props: `variant`, `size`, `loading`, `disabled`, `iconLeft`, `iconRight`, `href` (renders a `Link`), `target`, `rel`, `download`, `data-analytics-event`, `type`, `onClick`.

| Variant | Look                                                        | Hover                                            | Use                                                      |
| ------- | ----------------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------- |
| primary | solid `ds-cta`, white text, keycap edge `ds-cta-edge`       | `ds-cta-hover`, lift 1px                         | The one primary action per section                       |
| outline | `ds-surface2` fill, `ds-border2` border                     | tint toward text colour, edge follows            | Secondary action                                         |
| ghost   | transparent, muted text, `ds-border` border                 | accent border and text, faint accent fill        | Tertiary, low emphasis                                   |
| resume  | accent-tinted fill, accent-strong text, 1.5px accent border | slightly stronger tint; download icon drops once | Every résumé download (nav, mobile nav, home CTA, about) |
| danger  | `ds-error` fill                                             | slightly transparent                             | Destructive only                                         |

| Size | Min height | Padding | Text | Radius |
| ---- | ---------- | ------- | ---- | ------ |
| sm   | 32px       | 12 x 4  | 13px | 6px    |
| md   | 40px       | 20 x 8  | 14px | 8px    |
| lg   | 48px       | 24 x 10 | 15px | 12px   |

States: default, hover (lift 1px, edge 4px), active (press 2px, edge 1px), focus-visible (ring), disabled (50% opacity, no motion), loading (spinner). Reduced motion: no transform on hover or press. One primary per section; the Contact CTA stays the main action, which is why résumé is tinted, not solid.

## 3. Card (`components/ui/Card.tsx`)

Variants: `default` (surface, border, shadow-sm), `hover` (adds `card-glow`, pointer), `accent` (adds a faint accent ring), `spotlight` (cursor-tracked glow, pair with `CardTilt`). Padding: `none`, `sm` 16, `md` 24, `lg` 32. Radius 16px, `overflow-hidden`. Sub-components: `CardHeader` (bottom border), `CardFooter` (top border). `as` can be `div`, `article`, `section`, `li`. Flat borders on purpose: no animated gradient border.

## 4. Badge (`components/ui/Badge.tsx`)

Variants: default, blue, purple, green, warn, error, muted. Sizes: sm (10px, px 8 py 3), md (11px, px 12 py 5). Optional `dot` and `icon`. Text on a tint always uses a `-strong` or mixed token (see design-system 2.4). Never colour-only status: include the word.

## 5. Input and Textarea (`components/ui/Input.tsx`)

- Label above, optional hint, error below (`role="alert"`). `useId` links `label`, `aria-describedby` and `aria-invalid`.
- Field: `bg-ds-surface2`, `border-ds-border`, radius 8px, text 14px, height 44px (`h-11`), `placeholder:text-ds-muted`, `focus:border-ds-accent`, 200ms colour transition.
- Error: `border-ds-error`. Disabled: 50% opacity, `cursor-not-allowed`.
- Open item: border contrast (design-system 2.3).

## 6. Reveal (`components/ui/Reveal.tsx`)

Marks children `.is-visible` the first time they pass 15% intersection, which plays a 0.5s settle (`reveal-settle`) with an optional `delay` (ms, as `--reveal-delay`). `repeat` replays when it leaves and returns. **Content is never hidden while waiting** (an earlier version clipped to zero width and Chrome never reported it as intersecting, so the contact form stayed blank). Arrival only adds motion.

## 7. Theme toggle (`ThemeToggle.tsx`)

Switches `data-theme` on `<html>`, saves to `localStorage`, re-applies in a post-mount effect. Default follows `prefers-color-scheme` with no JavaScript.

## 8. Layout shell

- **Navbar:** server wrapper, logo, desktop links, active dot indicator (`NavbarLinks`, client), primary "Get in touch", résumé button, theme toggle. Mobile: native `<dialog>` with focus trap, closes on route change.
- **Footer:** server component; `address`, nav, legal and social links.
- **Breadcrumb:** visible trail plus its own BreadcrumbList JSON-LD (do not add a second).

## 9. Page template (every significant page)

```
buildMetadata({ title, description, canonical, ... })   // unique title 50-60, description 130-160
<JsonLd data={...} />                                   // builders in lib/schema/builders.ts
<Breadcrumb />                                          // where it applies
<h1 className={H1_DISPLAY | H1_HEADLINE}>               // one per page, shared constant
sections ...                                            // Server Components by default
<FaqSection />                                          // key pages and every post
```

Must also: appear in `sitemap.ts`, have a 375px first-fold CTA, pass both themes.

## 10. Content flow

`content/projects/*.json` and `content/blogs/*.mdx` are read by `lib/markdown/*` (gray-matter, next-mdx-remote), validated by `lint:content`, and rendered by Server Components. To move to a CMS, replace only `lib/markdown`. Each type has its own interface in `types/`.

## 11. Analytics events

`trackEvent()` in `lib/analytics/events.ts`: `contact_form_submitted`, `github_link_clicked`, `resource_clicked`, `blog_post_read` (75% scroll), `cv_viewed`. A delegated click listener reads `data-analytics-event`. Proposed, not built: `project_card_clicked`, `projects_filter_used`, `service_cta_clicked`.

## 12. Quality gates (run before any merge request)

`pnpm lint` (zero warnings), `pnpm lint:content`, `pnpm test:unit`, `pnpm tsc --noEmit`, `pnpm qa` (static security, 200 to 1440px responsive, axe, toolkit flows). Deploys go to `dev` (staging) first; `main` is a release (RULE 9).
