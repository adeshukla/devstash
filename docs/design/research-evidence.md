# Research and evidence

What is actually known about the design, where it comes from, and what is not known. No user research has been run, so there are no interview or survey findings here; instead this file holds the **desk research, an expert (heuristic) review, a contrast audit and a reference review**, each labelled with its method and its limits.

| Type                                              | Status                                                                                                                                                                            |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Primary user research (interviews, tests)         | **Not done.** Plan ready: [ux-research-plan.md](ux-research-plan.md)                                                                                                              |
| Search and traffic baseline                       | Done 2026-09-04 (repo memory and Search Console): external backlinks were zero; Core Web Vitals had no field data because traffic was too low; performance was not the bottleneck |
| Audience analysis                                 | Written by the owner in `docs/home-page-strategy.md`; assumptions, not findings                                                                                                   |
| Heuristic evaluation (this file, section 2)       | Done by reading the wireframes and code; **one reviewer, not a usability test**                                                                                                   |
| Colour contrast audit (design-system section 2.3) | Done, computed                                                                                                                                                                    |
| Reference review (section 3)                      | One reference site observed, not a market study                                                                                                                                   |

---

## 1. What the repo already tells us

- **Audience and priority order:** recruiters, then companies and founders, then developers, then search engines (`docs/home-page-strategy.md`).
- **Past dead end:** the root URL used to serve a coming-soon page, so every résumé or shared link landed on a wall. Fixed; the home page is now real.
- **SEO baseline (2026-09-04):** the real cause of low impressions was no external backlinks, not page speed.
- **Mobile audit (2026-07-17):** fixes to filters, reveal timing, mobile-nav animation and header spacing.
- **Performance:** the hero `h1` must not be animated; continuous gradient animation repaints every frame (see decision log D-007, D-008).

These are facts about the product. None of them says how visitors behave once they arrive.

---

## 2. Heuristic evaluation (Nielsen's 10, one reviewer)

Scope: the six wireframed pages and the code behind the shared components. Severity: **1** cosmetic, **2** slows people down, **3** blocks a task. These are hypotheses to confirm with real users, not measured problems.

| #    | Heuristic                      | Finding                                                                                                                                         | Sev | Page     | Suggested action                                                              |
| ---- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | --- | -------- | ----------------------------------------------------------------------------- |
| 1    | Visibility of system status    | Contact form has sending, success and error states designed; response time is `[TODO]` so the success message cannot say when to expect a reply | 2   | Contact  | Commit to a real response time or say "I reply by email"                      |
| 2    | Match with the real world      | Nav labels "Lab", "Extensions" are insider terms for a first-time visitor                                                                       | 2   | All      | Test whether one grouped menu or a one-line descriptor helps (open question)  |
| 3    | User control and freedom       | Projects filters have no obvious "clear all" in the wireframe                                                                                   | 1   | Projects | Add "Clear filters" and an empty-result message                               |
| 4    | Consistency and standards      | Eight top-level nav items on desktop exceed the usual 5 to 7                                                                                    | 2   | All      | Group Lab, Extensions, Resources, Tools, or test as is                        |
| 5    | Error prevention               | Contact has only three fields and inline errors that keep typed text                                                                            | 1   | Contact  | Already good; keep                                                            |
| 6    | Recognition over recall        | Project cards show the title and one line, but "Tool" and the stack are only visible on hover for some covers                                   | 2   | Projects | Make status and category visible at rest                                      |
| 7    | Flexibility and efficiency     | No shortcut to jump to a project or to the résumé from a deep page                                                                              | 1   | Detail   | Consider a sticky "Contact / Résumé" action on long pages                     |
| 8    | Aesthetic and minimal design   | Home mobile is about 3000px long in the wireframe, so the closing CTA sits far down                                                             | 2   | Home     | Test whether a sticky contact action is needed (open question)                |
| 9    | Help users recover from errors | Error text is announced (`role="alert"`) and tied to the field                                                                                  | 1   | Forms    | Already good                                                                  |
| 10   | Help and documentation         | FAQ exists on the posts and key pages; Services FAQ should cover "how do I start" and "what do you need from me"                                | 1   | Services | Review FAQ content                                                            |
| A11y | Non-text contrast              | Input borders use `ds-border` (1.3 to 1.5:1), under the 3:1 WCAG 1.4.11 expects for a control's boundary                                        | 2   | Forms    | Decide: stronger border or rely on label and focus ring; then record in D-log |
| A11y | Colour as the only signal      | Status badges pair colour with a word                                                                                                           | 1   | Projects | Already good                                                                  |

**Limits:** one reviewer who also built the site is biased; severities are judgement. Treat the table as a to-test list.

---

## 3. Reference review (one site, observed 2026-12-13)

Observed: a portfolio the owner shared, built as an interactive 3D room (a desk scene; clickable objects open the work), hosted on Vercel, with a "View Lite" fallback. I did not inspect its analytics, only what loads and renders.

| Aspect       | What it does                                                       | Lesson for DevStash                                                                                         |
| ------------ | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Concept      | The whole portfolio is one object (a desk); strong, memorable      | A single strong idea beats a template; DevStash's equivalent is the "stash / workshop" language (see D-014) |
| Cost         | About 1 MB of script, several canvases, heavy assets on first load | Heavy first load is the trade-off; DevStash's performance budget rules this out for the main site           |
| Access       | Work is behind objects, so a recruiter must explore                | Proof stays on the first screen at DevStash                                                                 |
| Safety valve | A "Lite" version exists                                            | If a 3D or heavy section is ever added, ship a light fallback and never block the content                   |

**Limits:** one site; not a competitor set, not representative.

---

## 4. Gaps and how to close them

| Gap                                                    | Cheapest way to close                                                                                                             | Output                                                              |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| No evidence visitors find role fit and contact quickly | Run the 5-person test                                                                                                             | Counts per task, top 3 issues                                       |
| No baseline for contact, résumé or project clicks      | Events exist (`contact_form_submitted`, `cv_viewed`, `github_link_clicked`, `blog_post_read`); add project-card and filter events | A baseline after 30 days                                            |
| Input border contrast unverified in context            | One design call plus an axe run                                                                                                   | Decision entry                                                      |
| Original colour and font rationale not recorded        | Owner writes two lines each                                                                                                       | `[TODO]` lines in design-system sections 2.2 and decision log D-005 |
| Which nav grouping works                               | A/B by test, or card-sort with 5 people                                                                                           | Decision entry                                                      |

**Rule for this file:** add a result only with its method, date and sample size. Report counts, not percentages, for samples this small.
