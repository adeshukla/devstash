# Handoff spec

For building or changing the six core pages. The wireframes are low fidelity on purpose: layout, content order and behaviour are specified here; visual style comes from the DevStash brand tokens, not from the grey boxes.

## Visual system to apply (do not use the wireframe greys or Inter)

- Colour tokens: `ds-bg #0B0F19`, `ds-surface #111827`, `ds-surface2 #161F2E`, `ds-accent #3B82F6`, `ds-purple #8B5CF6`, `ds-text #F3F4F6`, `ds-muted #9CA3AF`, `ds-border #1F2937`, `ds-border2 #2A3649`. Never arbitrary colours (RULE 6).
- Type: DM Sans for UI and headings, JetBrains Mono for code. H1 sizes come from `lib/utils/typography.ts`; do not hand-size page H1s.
- Components: `components/ui` (Button, Card, Badge, Input, Separator, Skeleton); layout in `components/layout`; sections in `components/sections`.

## Shared shell

| Element       | Spec                                                                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Nav (desktop) | Logo, 8 links (Projects, Services, Lab, Extensions, Blog, Resources, Tools, About), primary "Get in touch". Active link has a dot indicator. |
| Nav (mobile)  | Logo + Menu button opening a native `<dialog>` with focus trap; closes on route change.                                                      |
| Footer        | Brand line, three link columns (Site, Build, Connect), legal row.                                                                            |
| Breadcrumb    | Visible trail; emits its own BreadcrumbList JSON-LD (do not add a second).                                                                   |

## Page specs

### Home `/`

| #   | Section           | Behaviour / notes                                                                                                    | Component       |
| --- | ----------------- | -------------------------------------------------------------------------------------------------------------------- | --------------- |
| 1   | Hero              | Availability line, H1 value prop, sub-line, CTAs View projects and Get in touch, stats row, visual. H1 not animated. | `HeroSection`   |
| 2   | Selected projects | Up to 6 featured; falls back to latest. "All projects" link.                                                         | `ProjectsGrid`  |
| 3   | Latest writing    | Up to 3 posts; renders nothing if none.                                                                              | `FeaturedPosts` |
| 4   | Closing CTA       | Get in touch + Download résumé (fires `cv_viewed`).                                                                  | section         |

### Projects `/projects`

| #   | Section    | Behaviour / notes                                                                                                                               |
| --- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Header     | H1 + one-line intro                                                                                                                             |
| 2   | Filter bar | Category chips, search, sort, result count; client component                                                                                    |
| 3   | Grid       | 3 columns desktop, 1 mobile; animated covers loop on hover/focus (desktop), always on touch; transform/opacity only; stops under reduced motion |

### Project detail `/projects/[slug]`

Order is fixed: breadcrumb and title, primary action (Live site), cover, case study (problem, approach, key decisions, highlights), at-a-glance sidebar (status, year, category, tech), next project. Sidebar stacks above the case study on mobile only if testing shows readers need it first; default is below the cover.

### Blog post `/blog/[slug]`

Breadcrumb, category, H1, byline with published and updated date, featured image, TOC (left on desktop, collapsed row on mobile), article, author bio, FAQ (visible Q&A plus FAQPage JSON-LD), related posts. Posts use `seoTitle` when the title would exceed 49 characters.

### Services `/services`

Header, offerings (who it is for, what you get, Start a project), how an engagement runs (four steps), FAQ, closing CTA. No pricing.

### Contact `/contact`

Form (name, email, message; Resend delivery via `/api/contact`), direct options, availability, FAQ. Success text names a response time only when a real one is committed (`[TODO]` today).

## Interaction and states

| Element        | Default                    | Hover / focus                                           | Active         | Error / empty                                                |
| -------------- | -------------------------- | ------------------------------------------------------- | -------------- | ------------------------------------------------------------ |
| Primary button | Filled                     | Visible focus ring, subtle lift on hover (desktop only) | Pressed state  | Loading shows spinner and disables                           |
| Project card   | Static cover               | Cover loop plays                                        | Navigates      | n/a                                                          |
| Filter chip    | Outline                    | Focus ring                                              | Filled when on | Zero results: message and "Clear filters"                    |
| Form field     | Label above, hint optional | Focus ring                                              | n/a            | Inline message linked by `aria-describedby`; typed text kept |
| FAQ row        | Closed                     | Focus ring                                              | Toggles open   | n/a                                                          |

## Analytics

Existing: `contact_form_submitted`, `github_link_clicked`, `resource_clicked`, `blog_post_read`, `cv_viewed`. Proposed additions (not built): `project_card_clicked`, `projects_filter_used`, `service_cta_clicked`.

## Prototype coverage

The Figma prototype links nav, CTAs, project cards and post links between the six frames, desktop and mobile separately. Not linked (no frames): Lab, Extensions, Resources, Tools, About, Blog index, form submission, FAQ expand, Menu open.

## Open questions for the owner

1. Real hero stats, or remove the row?
2. Real response time for Contact?
3. Group secondary nav items (Lab, Extensions, Resources, Tools)?
4. Should project detail show a visible outcome section once real outcomes exist?
