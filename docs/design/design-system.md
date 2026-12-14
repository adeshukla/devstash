# DevStash design system and guidelines

The rules for any future page or component. Everything here is taken from the code (`app/globals.css`, `components/ui/*`, `lib/utils/typography.ts`, `app/layout.tsx`) or computed from it. Where a reason was never recorded, it says so instead of inventing one.

Companion files: [decision-log.md](decision-log.md) (why), [low-level-design.md](low-level-design.md) (component specs), [research-evidence.md](research-evidence.md) (evidence and gaps), and the older visual brand sheet `docs/devstash-brand-guidelines.html` (logo, lockups, theme previews).

Source of truth order if two things disagree: **code > this file > Figma > older docs**. Update the file that lost.

---

## 1. Principles

1. **Task first.** Each page has one job and one primary action (see page requirements). Decoration never competes with it.
2. **Boring-good over clever** (RULE 1). A solid colour and a clear layout beat an effect.
3. **Proof before prose.** Real work comes before biography; nothing is shown that is not real (RULE 5).
4. **Not template-looking.** The codebase deliberately removed gradient buttons, shine and glow, animated gradient borders and hero text gradients because they read as AI-template styling and repainted every frame. Do not reintroduce them.
5. **Accessible by default.** Colours are chosen against measured contrast, not by eye. Motion respects `prefers-reduced-motion`.
6. **Fast by default.** Server Components, `next/image`, `next/font`, transform and opacity animation only, a performance budget (LCP < 2.5s, CLS < 0.1, INP < 200ms).

---

## 2. Colour

Tokens live in `@theme` in `app/globals.css`. Use the Tailwind class (`bg-ds-surface`, `text-ds-muted`). **Never write a hex value in a component** (RULE 6).

### 2.1 Tokens (dark is the default theme)

| Token                                     | Dark                              | Light                 | Use                                                              |
| ----------------------------------------- | --------------------------------- | --------------------- | ---------------------------------------------------------------- |
| `ds-bg`                                   | `#0B0F19`                         | `#FFFFFF`             | Page background                                                  |
| `ds-surface`                              | `#111827`                         | `#F1F5F9`             | Cards, panels                                                    |
| `ds-surface2`                             | `#161F2E`                         | `#EEF1F6`             | Inputs, title bars, outline buttons                              |
| `ds-text`                                 | `#F3F4F6`                         | `#0F172A`             | Primary text                                                     |
| `ds-muted`                                | `#9CA3AF`                         | `#586375`             | Secondary text, metadata                                         |
| `ds-border`                               | `#1F2937`                         | `#CBD5E1`             | Dividers, card edges                                             |
| `ds-border2`                              | `#2A3649`                         | `#94A3B8`             | Stronger edges, keycap ledge                                     |
| `ds-accent`                               | `#3B82F6`                         | `#2563EB`             | Links, focus, highlights (not text on tints)                     |
| `ds-accent-strong`                        | `#60A5FA`                         | `#1D4ED8`             | Accent **text** on a pale accent tint                            |
| `ds-cta` / `ds-cta-hover` / `ds-cta-edge` | `#2563EB` / `#1D4ED8` / `#1E3A8A` | same                  | Solid primary button fill and its keycap edge                    |
| `ds-purple`                               | `#8B5CF6`                         | `#5B21B6`             | Secondary accent, used sparingly (logo cursor bar, purple badge) |
| `ds-success`                              | `#10B981`                         | `#065F46`             | Live / success                                                   |
| `ds-warning` / `ds-warning-strong`        | `#F59E0B` / `#F59E0B`             | `#B45309` / `#92400E` | Warning, and its AA-safe text                                    |
| `ds-error`                                | `#EF4444`                         | `#DC2626`             | Errors, destructive                                              |

### 2.2 Why these values

**Recorded in the code (reliable):**

- The `-strong` and `cta` tokens exist purely for contrast. White text on `#3B82F6` is about 3.7:1, which fails AA for button text, so primary buttons use `#2563EB` (about 5.2:1) in both themes.
- Light-theme accent, purple, success and warning were all darkened because their pale tinted badges dropped under 4.5:1.
- Light-theme `surface` was moved a clear step away from the white page, because a near-white surface made every bordered card look flat.

**Reconstructed, not recorded (treat as a working rationale):**

- A near-black navy base and a single blue accent follow developer-tool convention, which signals "engineering" quickly and keeps the page calm so project work carries the colour. Blue also reads as "interactive" for links and focus.
- Violet is a deliberate second voice, kept rare so blue stays the one action colour.
- `[TODO: Adesh]` If there was an original reason for blue plus violet, add it here.

### 2.3 Contrast (computed, WCAG relative luminance)

Method: pair luminance ratio; tints are the colour at 10% over `ds-surface`. Re-run when a token changes. AA needs 4.5:1 for body text and 3:1 for large text and UI boundaries.

| Pair                                                   | Dark | Light |
| ------------------------------------------------------ | ---- | ----- |
| Text on page                                           | 17.4 | 17.9  |
| Text on surface                                        | 16.1 | 16.3  |
| Muted on page                                          | 7.5  | 6.1   |
| Muted on surface                                       | 7.0  | 5.5   |
| Muted on surface2                                      | 6.5  | 5.4   |
| Accent text on page                                    | 5.2  | 5.2   |
| Accent-strong text on accent/10 tint                   | 6.2  | 5.3   |
| Raw accent on accent/10 tint (what `-strong` replaced) | 4.3  | 4.1   |
| White on CTA `#2563EB`                                 | 5.2  | 5.2   |
| White on raw accent                                    | 3.7  | 5.2   |
| Success on success/10 tint                             | 6.0  | 6.0   |
| Border on page                                         | 1.3  | 1.5   |
| Border2 on page                                        | 1.6  | 2.6   |

**Open finding:** borders are decorative at 1.3 to 2.6:1. Cards are fine because they also carry a shadow, but form inputs use `ds-border`, which is below the 3:1 WCAG 1.4.11 asks for a control's boundary. Decide: strengthen the input border, or confirm the label and focus state are enough. Logged in [research-evidence.md](research-evidence.md).

### 2.4 Rules

- Accent **text** on a tint uses `ds-accent-strong`, never `ds-accent`.
- Solid primary fills use `ds-cta`, never `ds-accent`.
- Status is never colour-only: pair colour with a word or icon.
- Light and dark are both first-class. Check every new component in both.

---

## 3. Typography

| Role                   | Font                                                 | Notes                                        |
| ---------------------- | ---------------------------------------------------- | -------------------------------------------- |
| UI and headings        | DM Sans (`--font-sans`), weights 300 to 700          | self-hosted via `next/font`, no layout shift |
| Code, labels, metadata | JetBrains Mono (`--font-mono`), 400 to 700           |                                              |
| Wordmark               | DM Sans 700, letter-spacing -0.04em, "Dev" in accent |                                              |

**Page `h1`:** use the shared constants in `lib/utils/typography.ts`; never size a page `h1` by hand.

- `H1_DISPLAY`: short page names. `clamp(36px, 6vw, 72px)`, bold, line-height 1.02, tracking -0.035em.
- `H1_HEADLINE`: sentence titles (post, case study, tool). `clamp(30px, 4.6vw, 56px)`, bold, line-height 1.08, tracking -0.03em.
- The home hero has its own size in `HeroSection` because it is the LCP element.
- Both carry `overflow-wrap: anywhere` so long words stay inside a 300px screen.

**Rules:** one `h1` per page; heading levels never skip; body text 14 to 18px; line length about 62 characters (`max-w` on prose); no all-caps paragraphs.

---

## 4. Layout and spacing

- **Site container:** `--container-site: 88rem` (1408px) for the home page, navbar and footer. Inner pages use narrower reading widths. This is wider than the common 1152px template width on purpose.
- **Responsive range:** 200px to 1440px is supported and tested (`pnpm qa`). Check 375, 290 and 200 for overflow.
- **Mobile first-fold:** the primary CTA of a page must sit inside a 375 x 667 viewport.
- **Spacing:** Tailwind's 4px scale. Common steps: 8, 12, 16, 24, 32, 48, 64, 96. Cards use padding 16 (`sm`), 24 (`md`), 32 (`lg`).
- **Radius:** card 16px (`--radius-card`), pill 100px, buttons 6 / 8 / 12px (sm / md / lg), inputs 8px.

---

## 5. Elevation and surfaces

- Cards: surface fill, 1px border and `shadow-sm`. The shadow gives the edge real definition where border, surface and page are close in value (especially in light mode).
- No animated gradient borders (they repainted every frame and read as template styling).
- The one physical metaphor is the **keycap** button: a 3px darker bottom edge, a 1px lift on hover, a 2px press on click.

---

## 6. Motion

**Easing:** `--ds-ease-smooth: cubic-bezier(0.22, 1, 0.36, 1)` for hover and entrance motion.

| Pattern                      | Duration      | Notes                               |
| ---------------------------- | ------------- | ----------------------------------- |
| Keycap hover / press         | 0.12s         | lift 1px, press 2px                 |
| Colour / border change       | 0.15s to 0.3s |                                     |
| Card hover                   | 0.3s to 0.4s  | transform and shadow, border-colour |
| Entrance (`Reveal`, fade-up) | 0.5s          | stagger via `--reveal-delay`        |
| Self-drawing stroke          | 0.7s          | success checkmark                   |

**Hard rules**

1. Animate `transform` and `opacity` only. `background-position` and similar are not compositor-friendly and caused the removed hero gradient.
2. Infinite decorative motion runs only at 768px and up **and** with `prefers-reduced-motion: no-preference`.
3. Under `reduced`, go straight to the finished state. Every new animation needs a reduced-motion branch.
4. **Never wrap the hero `h1` in an entrance animation.** It is the LCP element; doing so delayed the metric.
5. One idea per animation. If it does not help understanding or give feedback, remove it.

---

## 7. Components (summary; full specs in [low-level-design.md](low-level-design.md))

| Component                                                             | Variants                                         | Sizes                                  |
| --------------------------------------------------------------------- | ------------------------------------------------ | -------------------------------------- |
| Button                                                                | primary, ghost, outline, danger, resume          | sm 32px, md 40px, lg 48px (min-height) |
| Card                                                                  | default, hover, accent, spotlight                | padding none, sm, md, lg               |
| Badge                                                                 | default, blue, purple, green, warn, error, muted | sm 10px, md 11px                       |
| Input / Textarea                                                      | normal, error                                    | label, hint, error, `aria-describedby` |
| Breadcrumb, Navbar, Footer, Pagination, Skeleton, Reveal, ThemeToggle |                                                  |                                        |

Rules: build from `components/ui` first; add a variant before adding a new component; a new component gets all states (default, hover, focus-visible, active, disabled, error where relevant) in both themes.

---

## 8. Themes

- Default is dark. Light applies via `[data-theme='light']` (explicit toggle, saved in `localStorage`) or `prefers-color-scheme: light` (first-visit default with no JavaScript).
- There is deliberately **no blocking inline script**. The trade-off: a returning visitor who overrode their system theme can see one frame of the system theme. This was chosen over a script that crashed.
- Nested scoping needs an explicit `[data-theme='dark']` block (it exists) so a dark panel inside a light page resets correctly.
- Code blocks use dual themes through `rehype-pretty-code`.

---

## 9. Accessibility checklist (every page and component)

- Contrast meets section 2.3; check both themes.
- Visible `:focus-visible` on every interactive element; logical tab order; no keyboard traps (the mobile nav uses a native `<dialog>` with a focus trap).
- Targets at least 44px on touch where possible.
- Form fields have a visible label, and errors use `aria-invalid` and `aria-describedby`.
- Images have meaningful `alt`, or `alt=""` when decorative.
- Heading order is logical; landmarks are present.
- Run `pnpm qa` (responsive 200 to 1440px, axe, security audit). Automated checks do not replace a manual keyboard pass.

---

## 10. Content and voice

- Plain, specific, first-person where it is the author speaking. No hype words.
- Never invent a metric, client, testimonial, benchmark or "human" anecdote. Use `[TODO: ...]` (RULE 5). Real numbers only from the repo or a cited report.
- Titles 50 to 60 characters, descriptions 130 to 160, posts take `seoTitle` when the title would exceed 49 characters. FAQs on every post and key page.
- No pricing on the site (decision 2026-12-13). No DevStash brand social accounts; X is personal.

---

## 11. Process: adding a page or component

**New page**

1. Name the visitor, the one job and the one primary action. Add to the [design-requirements](design-requirements.md) table.
2. Wireframe it (desktop and mobile) in the Figma file; add the numbered decision notes.
3. Build with `buildMetadata()`, `<JsonLd>`, breadcrumb, a single `h1` from the shared constants, and a sitemap entry.
4. Check: 375 first-fold CTA, 200 to 1440 overflow, both themes, keyboard, reduced motion.
5. `pnpm lint` (zero warnings), `pnpm lint:content`, `pnpm test:unit`, `pnpm qa`.
6. Commit to `dev`; do not merge to `main` until told (RULE 9).

**New component**

1. Does an existing component plus a variant cover it? If yes, stop.
2. Tokens only, no hex. All states, both themes.
3. Add it to [low-level-design.md](low-level-design.md) and the Figma component page.

**New colour or token**

1. Compute contrast against every surface it will sit on; record it in section 2.3.
2. Add it to `@theme` and to **both** theme blocks.
3. Write the reason in a comment next to the token, as the existing `-strong` tokens do.

---

## 12. Don'ts

- No gradient or glow buttons, shine, animated gradient borders, gradient hero text.
- No near-black plus neon accent, pill eyebrow badge, grey second headline, 3-column icon-card grid or numbered step cards as a default layout.
- No arbitrary colours, no hand-sized page `h1`, no `use client` unless interactive.
- No testimonials, logos or stats that are not real.
- No new files outside the folder structure (RULE 8).
