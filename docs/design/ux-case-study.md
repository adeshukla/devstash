# UX case study: making a developer portfolio decidable in under a minute

> Status: design rationale for the live site plus a validation plan. It contains no user-research results because none have been collected. Claims about the design come from the repo; anything about user behaviour is labelled as a hypothesis.

## 1. Context

DevStash is one developer's site (Adesh Shukla) that has to do several jobs for different readers: get a frontend role, win freelance work, and be useful to developers through writing and browser tools. It grew from a portfolio into a larger site (projects, lab tools, extensions, blog, services), which creates the core design risk: more content makes the one thing a visitor came for harder to find.

## 2. The problem

A visitor with a decision to make has very little time. A recruiter skims many candidates; a founder compares a few freelancers; a developer arrives from search on a single post.

If the site makes them hunt for **role fit, proof of work and a way to reach the owner**, they leave before deciding. Until early on, the root URL served a dead-end "coming soon" page, so anyone arriving from a résumé or a shared link hit a wall (see `docs/home-page-strategy.md`).

**Design question:** can each type of visitor find what they need in the first screen, and take the next step in two clicks?

## 3. Who it is for (hypotheses, not research)

| ID  | Visitor                 | What they are deciding       | Needs in the first minute                     |
| --- | ----------------------- | ---------------------------- | --------------------------------------------- |
| H1  | Recruiter / hiring lead | Is this person worth a call? | Role fit, availability, one proof, a résumé   |
| H2  | Founder / client        | Can they ship this for me?   | What is offered, what I get, how to start     |
| H3  | Developer reader        | Is this useful?              | The answer fast, then a reason to look around |

Source: the audience table in `docs/home-page-strategy.md`. These are working assumptions written by the site owner, not interview findings.

## 4. Constraints

- One author, no budget for research panels or paid tools.
- Stack and rules are fixed (Next.js, Server Components by default, performance budget, SEO required on every page).
- No invented proof: no fake testimonials, client logos or metrics (RULE 5). Sections that would need them are left out until real ones exist.
- Must work from 200px to 1440px wide.

## 5. Key design decisions and why

| Decision                                                                       | Reason                                                                         | Evidence in repo                                       |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------ |
| Availability, value proposition and two CTAs above the fold on Home            | A recruiter's first question is fit and availability                           | `docs/home-page-strategy.md`, Hero section             |
| Projects before any biography                                                  | Show proof before words                                                        | Home order: Hero, Selected projects, Writing, CTA      |
| Projects page is a client explorer (category chips, search, sort, count)       | 14 projects is too many to scan as one list                                    | `ProjectsExplorer.tsx`, wireframe `D/Projects`         |
| Project detail follows one structure: problem, approach, decisions, highlights | Every case study reads the same way, so a reader learns the format once        | `caseStudy` fields in `content/projects/*.json`        |
| Hero heading is never wrapped in an entrance animation                         | It is the LCP element; animating it delayed the metric                         | `devstash-lcp-animation-trap` note                     |
| Continuous gradient animations removed from hero and cards                     | They repaint every frame on the main thread and read as template styling       | CLAUDE.md known issues, 2026-10-23                     |
| Primary CTA must sit inside a 375x667 viewport                                 | Mobile visitors should not scroll to find the action                           | mobile first-fold practice, mobile UX audit 2026-07-17 |
| Contact form has three fields                                                  | Each extra field costs replies                                                 | wireframe `D/Contact`                                  |
| Blog stays at `/blog`                                                          | Keeps domain authority in one place                                            | RULE 3                                                 |
| No pricing on Services                                                         | Deliberate decision on 2026-12-13; FAQ answers cost questions honestly instead | wireframe notes                                        |
| No testimonials section                                                        | None are real yet                                                              | RULE 5                                                 |

## 6. What the wireframes show

Six core pages, desktop and mobile, in one Figma file with a clickable prototype (link in [README](README.md)). Each page has numbered sections and a note explaining why. Three flows are mapped on the `Sitemap & Flows` page:

- **A, Recruiter:** Home, view projects, open one project, read problem and decisions, contact or résumé.
- **B, Founder:** Home or Services, read offerings, check FAQ, contact form, success state.
- **C, Developer:** search result, blog post, TOC or FAQ, related post or a Lab tool.

## 7. What is known and what is not

Known (measured, from the repo's own reports):

- Search Console baseline of 2026-09-04: external backlinks were zero, which was identified as the main reason for low impressions. Core Web Vitals had no field data because traffic was too low, so performance was not the bottleneck.

Not known:

- Whether visitors actually find role fit, services or the contact form quickly. No usability test has been run.
- Which flow matters most. There is no baseline for contact submissions, résumé views or project clicks, so no improvement can be claimed.

## 8. Validation plan

Run the 5-person test in [ux-research-plan.md](ux-research-plan.md). Decide in advance what counts as a pass (for example, 4 of 5 complete each task unaided). Only after that, record real numbers here and mark each hypothesis as supported, not supported or unclear.

## 9. Risks and open questions

- The mobile home page is long (about 3000px in the wireframe). Test whether visitors reach the closing CTA, or whether a sticky contact action is needed.
- Eight top-level nav items on desktop may be too many for H1. Test whether Lab, Extensions, Resources and Tools should group under one entry.
- Stats in the hero are `[N]` placeholders; decide whether real, verifiable numbers exist before showing any.
- Response time on Contact is `[TODO]` until a real number is committed to.

## 10. What I would do next

1. Run the research plan with 5 people (recruiter or hiring-adjacent, a founder, a developer).
2. Fix the top three problems found; rerun with 3 new people.
3. Add one real quote only if and when someone agrees to be named.
4. Write the results into this file as findings, with dates.
