# Design decision log

One entry per decision that would be expensive to reverse. Format: context, options, decision, consequence. Dates are when it was recorded here or in the repo. "Source" points at where the evidence lives. Add new entries at the top; never rewrite an old one, supersede it.

---

## D-014 · Keep the current visual language; alternatives explored and not adopted

- **Date:** 2026-12-14
- **Context:** While documenting the design, three alternative visual directions were built as a working demo (`hifi-directions.html`): B "Ledger" (warm paper, serif, index table), C "Blueprint" (drafting-paper grid, dimension lines, part numbers), D "Pegboard" (colour-block tiles, hard shadows). The current look is A "Terminal".
- **Decision:** No redesign. The current system is the standard. The demo is kept as a record of what was considered and why it was not taken.
- **Why not B / C / D now:** the live site, 14 projects, the Lab and every page already share one coherent system; a change would touch all of it for no measured problem. If a future redesign is wanted, C is the strongest candidate (it fits the "stash / workshop / engineering" idea and is distinct from A), then B.
- **Consequence:** all future work follows [design-system.md](design-system.md). Revisit only with evidence (usability test results, see research plan).

## D-013 · Primary buttons are "keycaps", not gradient buttons

- **Date:** 2026-10-24 (commit e5676c0; comments in `globals.css`, `Button.tsx`)
- **Context:** Earlier buttons used gradient, shine and glow, the common template signature.
- **Options:** keep gradient; flat solid; solid with a physical behaviour.
- **Decision:** solid colour with a 3px darker bottom edge, 1px lift on hover, 2px press on click (`.keycap`).
- **Consequence:** life comes from behaviour, not decoration; cheaper to paint; recognisable and consistent. The `--edge` custom property colours the ledge per variant.

## D-012 · Primary fill is `#2563EB`, not the accent `#3B82F6`

- **Date:** 2026-10-23 (commit 53616f0; comment in `@theme`)
- **Context:** White text on `#3B82F6` is about 3.7:1, below AA for button text.
- **Decision:** a separate `ds-cta` token (`#2563EB`, about 5.2:1) used for solid primary fills in both themes.
- **Consequence:** two blues exist on purpose. Accent is for links, focus and highlights; CTA is for filled buttons.

## D-011 · `ds-accent-strong` for accent text on tints

- **Date:** first introduced 2026-08-20 (commit 1be7b8d, a11y fixes); extended to other tokens later
- **Context:** Accent text on a pale accent tint measured about 4.3:1 (dark) and 4.1:1 (light), under 4.5:1. Caught by the axe and Lighthouse checks.
- **Decision:** a theme-aware stronger token (`#60A5FA` dark, `#1D4ED8` light) for any small accent text on a tint. Same fix applied to purple, success and warning.
- **Consequence:** the badges pass AA in both themes. Rule: tinted-badge text never uses the raw accent.

## D-010 · Light theme made distinct from the page, not just bordered

- **Context:** Light `surface` was nearly the same as the white page, so bordered cards read as flat and "boring".
- **Decision:** `surface` moved to `#F1F5F9`; cards also take `shadow-sm`. `surface2` stayed because a darker value broke AA on tints.
- **Consequence:** cards have real edge definition in both themes. Any new surface colour must be re-checked against the tints that sit on it.

## D-009 · Theme: dark default, CSS-first, no blocking script

- **Context:** A blocking init script was the usual way to avoid a flash of the wrong theme, but it caused a crash.
- **Decision:** dark is the base; light applies by `[data-theme]` (toggle, saved) or `prefers-color-scheme` (no JS). Accept that an override can show one frame of the system theme.
- **Consequence:** zero crash risk and no FOUC for first-time visitors; a small known flicker for some returning visitors.

## D-008 · Remove continuous gradient animations

- **Date:** 2026-10-23
- **Context:** Hero text and card-border gradients animated `background-position`, which repaints every frame on the main thread and kept the LCP element from settling. They also read as template styling.
- **Decision:** removed. Remaining decorative motion runs only at 768px and up with no reduced-motion preference.
- **Consequence:** better mobile performance; a stricter motion rule (design-system section 6).

## D-007 · Never animate the hero `h1`

- **Context:** Wrapping the hero heading in an entrance animation delayed LCP.
- **Decision:** the home `h1` is static; motion goes on surrounding elements. Compare performance like with like (local vs local, preview vs preview).

## D-006 · Wide site container (88rem) on home, navbar and footer

- **Date:** 2026-10-24 (commit 1b58dd6)
- **Context:** Most templates stop at about 1152px, leaving big screens empty.
- **Decision:** `--container-site: 88rem`. Inner pages keep narrower reading widths.
- **Consequence:** the home page fills large screens; long-form pages stay readable.

## D-005 · Fonts: DM Sans and JetBrains Mono via `next/font`

- **Decision:** DM Sans for UI and headings, JetBrains Mono for code and labels, both self-hosted for zero layout shift.
- **Note:** the original reason for DM Sans over alternatives is not recorded. `[TODO: Adesh]`. The global preference to avoid default Geist/Inter is satisfied.

## D-004 · Shared `h1` scale

- **Decision:** two constants, `H1_DISPLAY` and `H1_HEADLINE`, in `lib/utils/typography.ts`; the home hero keeps its own size.
- **Consequence:** every page reads at the same scale; no hand-sized page titles.

## D-003 · No fabricated proof; no pricing

- **Decision:** no testimonials, client logos, stats or benchmarks unless real (RULE 5). Pricing is off the site (2026-12-13); the FAQ answers cost questions. Real quotes were skipped by decision on 2026-12-13.
- **Consequence:** the Home and Services wireframes leave `[N]` and `[TODO]` placeholders rather than filler.

## D-002 · Blog at `/blog` subfolder

- **Decision:** never a subdomain (RULE 3), to keep domain authority and backlinks together.

## D-001 · Local-only blog admin

- **Decision:** the admin is a development-only authoring tool (404 in production). Publishing is by commit and push. Going online would need a database or GitHub-commit storage and a hardened login; not needed for one author.

---

## Template for new entries

```
## D-0NN · Short title
- Date:
- Context: (what problem, what evidence)
- Options: (at least two, including "do nothing")
- Decision:
- Why:
- Consequence: (what gets easier, what gets harder, what to re-check)
- Source: (commit, file, test)
```
