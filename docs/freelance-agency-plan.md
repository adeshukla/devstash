# Plan: freelance and agency work from outside India

Status: draft, 2026-12-19. To be discussed after the last website edits.
Nothing here is built yet. No income, rate or timeline is promised: none of it can be known in advance.

## 1. The decision

Go for **agencies first** (US, UK, Australia, Europe), with **one niche: landing pages, speed and
tracking for agencies that run paid ads**. Use vetted marketplaces and Upwork/Contra as side
channels, not the main one.

Why this niche and not "general frontend developer":

- It is the work that is already on the CV: Chetu campaign landing pages that turn visitors into
  leads, Core Web Vitals and accessibility fixes, work with US stakeholders.
- It has proof that exists today: the UTM builder, link checker and report cleaner, the QR and
  WhatsApp tools, and the posts on GA4 and landing pages. These double as free samples to send.
- Agencies buy it as a **fixed-scope job**, which is easier to say yes to than "hire a developer".
- A general "frontend developer" competes with everyone; "landing pages for PPC agencies" competes
  with few people who also understand UTMs and GA4.

## 2. What is known and what is not

Checked on 2026-12-19 by web search. Most sources are vendors or blogs, so treat them as secondary.

| Claim                                                                                                    | Status                                                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Agencies outsource web work mainly to add capacity without permanent hires                               | Supported by several vendor blogs (marketing, so a motive to say it). [The White Label Agency](https://thewhitelabelagency.com/agency-outsource-web-development/), [Codeable](https://www.codeable.io/blog/white-label-web-development/)                                                         |
| Agencies see freelancers as inconsistent or hard to schedule                                             | Vendor claim. It is the objection to answer: show fixed turnaround and a named reply time                                                                                                                                                                                                        |
| Toptal, Arc and Gun.io vet with coding tests and interviews, not a degree                                | Described that way, but stage counts, acceptance rates and Gun.io's minimum experience (5 vs 10+ years) **conflict between sources**. Read each platform's own page before applying. [Arc comparison](https://arc.dev/employer-blog/toptal-turing-gigster-arc/)                                  |
| Turing's process                                                                                         | Not found from a primary source. Unknown                                                                                                                                                                                                                                                         |
| Export of services from India can be zero-rated under IGST, usually via an LUT filed each financial year | Several tax blogs agree. They **disagree on whether an unregistered freelancer can do it**. Confirm with a CA. [Masters India](https://www.mastersindia.co/blog/freelancer-gst-export-services-india/), [Tally](https://tallysolutions.com/gst/gst-software-saas-exports-international-clients/) |
| Bank e-FIRA/FIRC is the usual proof of foreign payment                                                   | Commonly recommended. Ask the bank                                                                                                                                                                                                                                                               |
| How long the first client takes, and what rate to expect                                                 | **Unknown.** Depends on how many agencies are contacted and the offer. Plan on activity targets, not income                                                                                                                                                                                      |

## 3. Offers (fixed scope, price per job)

Starting prices live on /agencies (source: lib/utils/agencyJobs.ts): landing page $350, speed audit $120, speed fix $300, UTM and GA4 cleanup $150 (launch prices set 2026-12-20 for the first 5 agency jobs, then raise; first set 2026-12-19 was $500/$200/$450/$250, itself below the US freelance range: scoped landing pages $1,500+, Core Web Vitals sprints $750-950, audits up to ~$495). 50% to start, 50% on delivery, 2 revision rounds. Raise after about 3 agency clients with reviews.

1. **Landing page build** from a design file, mobile-first, fast, with tracking ready.
2. **Speed and accessibility fix** for an existing page: audit, fixes, before/after PageSpeed result.
   Only quote results that were really measured on a real job.
3. **UTM and GA4 tracking cleanup**: naming rules, link audit, report cleanup (the Lab tools are
   the proof).

Each offer needs: what is included, turnaround time, number of revision rounds, what it costs
extra. Write that once and reuse it.

## 4. Channels, in order

1. **Agencies that run paid ads (main).** Build a list of 50 and contact them by name, by hand.
   Where to look: Clutch and similar agency directories, LinkedIn search for "PPC agency" /
   "performance marketing" owners and account managers, agencies that publish landing-page
   advice. Send a short message with one relevant free tool or post, then the offer.
2. **Referrals.** Former colleagues and clients at Chetu and IS Software. Ask each for one
   introduction or a LinkedIn recommendation. Cheapest channel, and it also fills the empty
   testimonial slot with something real.
3. **Vetted marketplaces** (Toptal, Arc, Gun.io, Turing). Apply to two. They filter by skill, not
   by degree, but the screening is long and selective. A side bet while outreach runs.
4. **Upwork and Contra.** Slow start, price pressure. Keep a profile live, do not depend on it.
5. **Wellfound** for US startup contract roles.

Not planned: automated cold email. It risks spam complaints and a damaged domain. Outreach stays
manual. Automation is only for tracking (a sheet of who was contacted and when).

## 5. Weekly routine (activity, not outcome)

- Week 1: finalise the three offers and a one-page "For agencies" section on the site; collect two
  real LinkedIn recommendations; set up a tracking sheet.
- Weeks 2 to 4: contact 10 agencies a week (30 in total), personalised, one free tool or post in
  each message. Apply to two marketplaces.
- Weeks 5 to 8: follow up once with everyone who did not reply; contact 10 new agencies a week;
  turn each answered question into a short post or FAQ.
- Weeks 9 to 12: review which message and which offer got replies, drop the rest.

Measure: messages sent, replies, calls, quotes sent, jobs won. If after 40 to 50 well-targeted
messages there are no replies, change the offer or the list before sending more.

## 6. Money, contracts, legal

- Payment: agree 50% upfront on new clients, balance on delivery. Wise or Payoneer for receiving.
- A one-page agreement: scope, revisions, IP transfers on full payment, confidentiality, payment
  terms. Have it checked once by someone qualified.
- GST: ask the CA whether to register and file an LUT for exports (see section 2: sources
  disagree). Keep invoices in the client's currency and keep the bank proof of receipt.
- **If a full-time job comes:** read the moonlighting or outside-work clause in the offer letter
  before accepting. If side work is not allowed, change the site (availability chips, Services
  page) on the day you join.

## 7. Site changes for later (not started)

- A short "For agencies" section on Services: the three offers, turnaround, how a job runs.
- Case studies only with numbers that were measured. No testimonials until a real one is received
  and approved. No invented client names.
- Keep the freelance positioning as it is for now (decided 2026-12-19).

## 8. Open decisions for the next discussion

- The three prices, or a "from" price for each.
- Which US overlap hours to offer.
- Which two marketplaces to apply to first.
- Whether to build the "For agencies" section before or after the first 10 messages go out.
