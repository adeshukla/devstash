# Design requirements

Scope: the six core pages in the Figma wireframes (Home, Projects, Project detail, Blog post, Services, Contact). Other pages (About, Lab, Extensions, Resources, Tools) follow the same shell and are out of scope here.

## 1. Goals

| Goal                                   | Visitor          | How we will know (no baseline yet)                 |
| -------------------------------------- | ---------------- | -------------------------------------------------- |
| Decide fit in under a minute           | Recruiter        | Usability task 1 and 2 pass (see research plan)    |
| Understand the offer and start contact | Founder / client | Task 4 and 5 pass; `contact_form_submitted` events |
| Get the answer, then explore           | Developer        | Task 6; `blog_post_read` events                    |

Non-goals: a login, a database-backed feature, pricing, testimonials, a CMS. Each was decided out for now.

## 2. Users

See hypotheses H1 to H3 in [ux-case-study.md](ux-case-study.md). All are assumptions until tested.

## 3. Information architecture

```
/                     Home
/projects             Projects explorer
  /projects/[slug]    Project detail (14 projects)
/services             Services
/lab                  Browser tools
/extensions           Extensions
/blog                 Blog list
  /blog/[slug]        Post
  /blog/category/[category]
  /blog/tag/[tag]
/resources  /tools  /about (/uses)  /contact
Utility: /privacy /terms /sitemap.xml /robots.txt
```

Rules: lowercase, kebab-case, no trailing slash, no query params for primary content. Blog is a subfolder, never a subdomain.

## 4. Content model (each type separately editable)

| Type      | Source                    | Key fields                                                                                                           |
| --------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Project   | `content/projects/*.json` | title, description, status, category, tech, liveUrl, githubUrl, highlights, caseStudy (problem, approach, decisions) |
| Blog post | `content/blogs/*.mdx`     | title, optional seoTitle (max 49 chars), description 130 to 160 chars, category, tags, readingTime, faqs             |
| Page copy | `content/pages/*`         | about and similar                                                                                                    |

## 5. Page requirements

| Page           | Must have                                                                                                   | Must not have                                         |
| -------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Home           | Availability, value prop, 2 CTAs above the fold; selected projects; latest writing; closing CTA with résumé | Long bio, testimonials, logo walls, unverified stats  |
| Projects       | Chips, search, sort, result count, card grid, empty state                                                   | A page that needs scrolling to find the filters       |
| Project detail | Breadcrumb, one primary action, case study in fixed order, at-a-glance sidebar, next project                | Stock imagery in place of the product                 |
| Blog post      | Byline with published and updated date, TOC, FAQ, author bio, related posts                                 | TOC that pushes the article below the fold on mobile  |
| Services       | Offerings with who/what/next step, how it runs, FAQ, contact CTA                                            | Pricing                                               |
| Contact        | 3-field form, direct options, designed success and error states, availability                               | Extra required fields, captcha unless spam demands it |

## 6. States to design (not only the happy path)

- Projects: loading, empty filter result, zero search matches.
- Contact: idle, field error, sending, success, server failure (keeps typed text).
- Blog: no posts yet (blocks hide), no related posts.
- Global: 404, JavaScript disabled (content still readable), reduced motion.

## 7. Responsive

Supported width range 200px to 1440px; wireframes cover 375 and 1440. The primary CTA of every page must sit inside a 375 x 667 viewport. Check at 290px and 200px for overflow before release (the QA suite already covers this range).

## 8. Accessibility

- One `h1` per page, logical heading order.
- All interactive elements reachable and visible on keyboard focus; target size at least 44px on touch.
- Contrast: text meets WCAG AA against its background in both light and dark themes.
- Animations use transform and opacity only and respect `prefers-reduced-motion`.
- Form fields have visible labels and errors tied with `aria-describedby`.
- Automated axe checks run in `pnpm qa`; they do not replace a manual keyboard pass.

## 9. Performance and SEO (from project rules)

- Lighthouse above 90 mobile and desktop; LCP under 2.5s, CLS under 0.1, INP under 200ms.
- Server Components by default; `use client` only where interactive (the Projects explorer is one).
- The hero `h1` is never wrapped in an entrance animation.
- Every page: unique title (50 to 60 chars) and description (130 to 160), canonical, Open Graph and Twitter tags, JSON-LD, sitemap entry.

## 10. Analytics events already defined

`contact_form_submitted`, `github_link_clicked`, `resource_clicked`, `blog_post_read` (75% scroll), `cv_viewed`. Add events for project-card click and filter use before testing the Projects flow, so the data is there when you need it.

## 11. Open questions

1. Group Lab, Extensions, Resources and Tools under one nav entry? (Test with H1.)
2. Is a sticky contact action needed on mobile Home?
3. Which hero stats, if any, can be backed by something verifiable?
4. What response time can Contact honestly promise?
