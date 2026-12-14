# DevStash design documentation

The design record for devstash.me: why it looks and behaves the way it does, the rules for extending it, and the files to build from. **Decision: no redesign.** The current visual language (dark navy, blue accent, keycap buttons, DM Sans) is the standard, and this package documents and protects it (see decision D-014).

## Read in this order

| #   | Document                                         | Use it to                                                                                                                                                              |
| --- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | [design-system.md](design-system.md)             | **The guidelines.** Colour (with computed contrast), type, layout, motion, themes, accessibility, content rules, and the process for adding a page, component or token |
| 2   | [decision-log.md](decision-log.md)               | See why each big choice was made, what else was considered, and add new decisions                                                                                      |
| 3   | [low-level-design.md](low-level-design.md)       | Build with the real component APIs, states, token-to-class map, page template, quality gates                                                                           |
| 4   | [ux-case-study.md](ux-case-study.md)             | The problem, hypotheses, decisions and what is still unproven                                                                                                          |
| 5   | [research-evidence.md](research-evidence.md)     | What is known (desk research, heuristic review, contrast audit) and what is not, with ways to close each gap                                                           |
| 6   | [ux-research-plan.md](ux-research-plan.md)       | Run the 5-person usability test                                                                                                                                        |
| 7   | [design-requirements.md](design-requirements.md) | Scope, IA, content model, page requirements, states                                                                                                                    |
| 8   | [handoff-spec.md](handoff-spec.md)               | Page-by-page build spec                                                                                                                                                |
| -   | [hifi-directions.html](hifi-directions.html)     | Appendix: three alternative looks that were explored and **not adopted** (A is the current site)                                                                       |

## Figma files

| File                                                                            | Contents                                                                                                                                        | Status                 |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| [Wireframes and prototype](https://www.figma.com/design/HRwIyV4TEsTg9kYzAto0Vq) | 6 pages desktop 1440 + mobile 375, decision notes, sitemap, problem framing, 3 user flows, clickable prototype (76 links)                       | Done                   |
| [Design system and hi-fi](https://www.figma.com/design/Jyxg2pJpA9E4gdZofQRPDl)  | Variables (Dark and Light colour, spacing, radius), 12 text styles, shadow style, foundations page, Button (30 variants), Badge (14), Input (3) | **Partial, see below** |

### What is not finished in the design-system Figma file

- **Known defect:** variants that tint with transparency (Button Outline hover, Ghost, Resume; Danger hover) render as solid fills, so their text is hard to read. Cause: opacity on variable-bound paints was not applied. Fix: set the paint opacity after binding, or use a separate tint layer with node opacity.
- **Not built yet:** Project card, Nav and Footer components; hi-fi screens (Home dark and light, Projects, Project detail, mobile Home); animated prototype (hover variants, smart animate).
- **Why it stopped:** the Figma Starter plan's MCP tool-call limit was reached on 2026-12-14. The Starter plan also allows only 3 pages per file and 1 mode per variable collection, which is why Dark and Light are two collections with identical variable names rather than two modes, and why pages are `Cover & Foundations`, `Components`, `Screens`.
- **To finish:** wait for the limit to reset or upgrade, then continue from the Components page. Nothing built so far needs redoing except the tint fix above.

The live site is itself the high-fidelity design for the current system; the Figma hi-fi screens would be a visual record of it, not a new design.

## Honesty rules for every document here

- Hypotheses are labelled as hypotheses. There is no user research yet, so nothing claims a finding.
- Numbers appear only when they exist in the repo or were computed (the contrast table is computed). Everything else is `[N]` or `[TODO]`.
- Where a reason for a choice was never recorded (original colour pick, font pick), the file says so and leaves a `[TODO: Adesh]` instead of inventing one.
- No testimonials, clients or conversion figures are invented (RULE 5).
- If code and a document disagree, the code wins; fix the document.

## Keeping this alive

When you change a token, a component or a page pattern: update `design-system.md` or `low-level-design.md`, add a `decision-log.md` entry if the change was a real choice, and record any new contrast numbers.
