# Agency delivery process: onboarding, invoicing, quality gates

Working document for white-label agency work (see `freelance-agency-plan.md` for the offer and prices). Items marked **[DECIDE]** need Adesh. Items marked **[CA]** are tax or legal points to confirm with a Chartered Accountant before the first invoice; they are written from general knowledge, not advice.

## 1. Lifecycle (what the /agencies page shows)

| #   | Stage                    | Who    | Output document               | Error it prevents                      |
| --- | ------------------------ | ------ | ----------------------------- | -------------------------------------- |
| 1   | Brief                    | agency | brief (the /agencies form)    | verbal scope                           |
| 2   | Fixed quote, within 24h  | me     | quote QT-YYYY-NNN             | price or scope disputes                |
| 3   | Deposit invoice, 50%     | me     | INV-YYYY-NNN (1 of 2)         | working unpaid, scope creep            |
| 4   | Build on private staging | me     | staging link, version history | big-bang surprises, no rollback        |
| 5   | QA gate                  | me     | QA checklist, pass or fail    | shipping a page that misses its limits |
| 6   | Handover + final invoice | me     | files, README, INV (2 of 2)   | "who built this, how do I edit it"     |

## 2. Onboarding a new agency (first job)

Send once, after the first brief is accepted:

1. **Welcome email** (template below): what happens next, who to write to, response time (24h for quotes), call hours (8-11 pm IST).
2. **Access list**: only what the job needs. Design file (view access), live URL or staging, GA4/GTM _viewer or editor_ on a named account, hosting only if a fix needs it. Ask for the minimum; never ask for the agency's own passwords: use invited accounts.
3. **NDA**: if they send one, review and sign before they share the design.
4. **Shared channel**: email by default, Slack: workspace adeshukla.slack.com exists (free plan). On the free plan external contact is one-to-one only (Slack Connect DMs, no shared channels) and history is limited to 90 days, so email stays the record. I send the invite from the agency contact's email. One thread per job, subject `[Client] job name`.
5. **Brand notes**: how they want files named, whether any code comments or footer text must carry their name.

Welcome email skeleton:

> Hi {name}, thanks for the brief on {job}. Next: you will get a fixed quote in writing within 24 hours. After you approve it I send invoice 1 of 2 (50%) and start when it clears. You will get a private staging link while I build, and a QA checklist before handover. Anything you need to add, reply to this thread. Calls are 8-11 pm IST (your morning in the US).

## 3. Quote format (QT-YYYY-NNN)

- Header: quote number, date, valid-until **[DECIDE: 14 or 30 days]**.
- Bill to: agency legal name.
- Scope: bullet list copied from the brief; one line stating what is **out** of scope.
- Deliverables: files, tracking set-up, readme.
- Price: fixed, in USD. Delivery: working days from deposit.
- Terms: 50% to start, 50% on delivery, 2 revision rounds, ownership on final payment, NDA on request.
- Change rule: work outside scope gets a new written quote before it starts.

## 4. Invoice format (the two-invoice pattern)

One invoice per milestone, numbered in sequence with no gaps: `INV-2026-001`, `INV-2026-002`. Never edit a sent invoice; issue a credit note and a new number.

Fields every invoice carries:

| Field                | Example / note                                                                                       |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| Title + number       | `INVOICE INV-2026-001`                                                                               |
| Issue date, due date | due on approval (invoice 1), within 7 days of handover (invoice 2) **[DECIDE]**                      |
| From                 | legal name, address, email **[DECIDE: trade name vs legal name]**; PAN; GSTIN if registered **[CA]** |
| Bill to              | agency legal name, address, tax ID if they have one                                                  |
| Reference            | quote number and job name                                                                            |
| Lines                | `Landing page build, 50% deposit` / `balance on delivery`, with the quote total shown                |
| Totals               | subtotal, tax line, total, currency `USD`                                                            |
| Payment details      | how to pay (see 5), reference to quote on the transfer                                               |
| Tax note             | export-of-services wording **[CA]**                                                                  |
| Terms                | late-payment rule **[DECIDE]**, e.g. work paused until paid                                          |

Worked example for the $350 landing page: invoice 1 = $175 deposit, invoice 2 = $175 on delivery. Prices live in `lib/utils/agencyJobs.ts`; the page computes both halves from there.

## 5. Getting paid from outside India **[CA] [DECIDE]**

Options people commonly use for USD from foreign clients: bank wire (SWIFT), Wise, Payoneer, PayPal. Trade-offs to compare: fees, FX rate, how the payment is documented for India (an inward remittance record is needed for exports), payout speed. Pick one primary and one backup, and print them on the invoice. Do not publish bank details on the website.

Questions for the CA before the first invoice:

1. Registration: is GST registration needed or advisable for an export-only freelancer at current turnover?
2. Export of services: zero-rating, whether a Letter of Undertaking (LUT) is filed, and the exact line to print on the invoice.
3. Currency and proof: what inward-remittance document to keep per payment, and how it ties to the invoice number.
4. Income tax: how to book foreign receipts, advance tax, and any presumptive scheme that applies.
5. Contracts: a one-page services agreement vs the quote terms being enough.

## 6. Quality gates (what "industry grade" means here, all checkable)

A job cannot be handed over until every gate passes. Anything failing goes back into the build.

- **Speed**: LCP under 2.5s, INP under 200ms, CLS under 0.1 on mobile (Google's "good" bands), measured with PageSpeed Insights and Lighthouse.
- **Accessibility**: whole page works by keyboard, visible focus, labelled form fields, readable contrast, automated axe pass.
- **Tracking**: every campaign link resolves, UTMs are lowercase and consistent, key events fire in GA4 DebugView, a test conversion appears.
- **Forms**: submit, validation errors, success state, spam protection.
- **Content check**: no placeholder text, working links, correct meta title and description.
- **Handover**: README (how to edit, where things live, how to deploy), file list, tracking-links CSV.

Record each pass in the QA checklist and send it with the handover. Do not quote numeric scores in marketing until a real before/after case study exists (RULE 5).

## 7. Practices that reduce errors

- One written source of truth per job: the brief, then the quote. Changes only by new quote.
- Private staging link for every build; version history for every change.
- Work only after the deposit clears; files released on final payment.
- Reuse the same checklist and README template every time, so quality does not depend on memory.
- After each job: a 3-line retro in the job folder (what slowed it, what to template next).

## 8. Document set to create

Quote template, invoice template (two numbers), welcome email, QA checklist, README template, change-request quote. **[DECIDE]** invoicing tool: a spreadsheet and PDF export is enough to start; a tool such as Wave or Zoho Invoice adds numbering and reminders without cost for a single freelancer (check current plans before relying on that).
