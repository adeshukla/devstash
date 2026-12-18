import { H1_HEADLINE } from '@/lib/utils/typography'
import type { Metadata } from 'next'
import Link from 'next/link'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { CaseStudyLink } from '@/components/lab/CaseStudyLink'
import { AnswerSummary } from '@/components/ui/AnswerSummary'
import { LabToolSchema } from '@/components/lab/LabToolSchema'
import { LabTour } from '@/components/lab/LabTour'
import { UtmToolkitNav } from '@/components/lab/UtmToolkitNav'
import { ReportCleaner } from '@/components/lab/ReportCleaner'
import { FaqSection } from '@/components/sections/FaqSection'

export const metadata: Metadata = buildMetadata({
  title: 'UTM Data Cleaner: Merge Duplicate GA4 Campaigns',
  description:
    'Paste a GA4 or Looker Studio export and merge rows that are the same campaign written differently. Get merged totals, a mapping list and a Looker Studio field. Free.',
  canonical: '/lab/utm-report-cleaner',
})

const FAQ = [
  {
    question: 'Why is one campaign split across several rows?',
    answer:
      'GA4 treats Spring_Sale, spring-sale and SPRING-SALE as three different values, so one campaign shows up as three rows and each looks smaller than the whole. The cleaner finds rows that match once capitals, spaces and separators are ignored.',
  },
  {
    question: 'Does it change my data in GA4?',
    answer:
      'No. GA4 keeps the values it received. The tool cleans your copy of the report and gives you the mapping, so your sheet or Looker Studio report can show merged rows. Fixing the cause means tagging links consistently.',
  },
  {
    question: 'What does it add up?',
    answer:
      'Columns that can be added: sessions, engaged sessions, new users, events, conversions, key events, views, clicks, impressions, cost, revenue, purchases, transactions and orders. Rates and averages, such as engagement rate, cannot be added. Total users and active users cannot either, because one person can appear under two spellings and would be counted twice. These are listed as left out.',
  },
  {
    question: 'How do I use the Looker Studio field?',
    answer:
      'Copy it, add a calculated field in your Looker Studio data source, paste the formula, and use that field instead of the original one in your charts. It maps each split spelling to the clean one.',
  },
  {
    question: 'Is my report uploaded anywhere?',
    answer:
      'No. The report is read in your browser and nothing is sent or stored. The example is made-up data.',
  },
  {
    question: 'Will it catch every kind of split?',
    answer:
      'It catches capitals, spaces, hyphens, underscores and dots, and common short source names such as fb, ig and li. Two genuinely different spellings, such as spring-sale and spring-promo, are different values and are left alone.',
  },
]

export default function UtmReportCleanerPage() {
  return (
    <>
      <LabToolSchema slug="utm-report-cleaner" path="/lab/utm-report-cleaner" />

      <main className="bg-ds-bg min-h-svh">
        <UtmToolkitNav current="clean" />
        <section className="border-ds-border border-b px-6 py-8 sm:py-12">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-ds-accent mb-4 font-mono text-sm">REPORT CLEANER</p>
            <h1 className={`${H1_HEADLINE}`}>One campaign, three rows?</h1>
            <p className="text-ds-muted mt-4 text-lg leading-relaxed">
              Paste an export from GA4 or Looker Studio. Rows that are the same campaign written
              differently are merged, with totals and a list you can paste back into your sheet.
              Free, and nothing leaves your browser.
            </p>
            <LabTour slug="utm-report-cleaner" />
          </div>
        </section>

        <AnswerSummary
          question="Why is one campaign split across several rows?"
          facts={[
            { label: 'Free' },
            { label: 'No signup' },
            { label: 'Stays in your browser' },
            { label: 'Case study', href: '/lab/utm-report-cleaner/case-study' },
          ]}
          width="max-w-5xl"
        >
          GA4 treats Spring_Sale, spring-sale and SPRING-SALE as three different values, so one
          campaign shows up as several rows. The cleaner merges rows that match once capitals,
          spaces and separators are ignored, and gives you the mapping. It cleans your copy of the
          report; it does not change data in GA4.
        </AnswerSummary>

        <section className="px-6 py-8 sm:py-12">
          <div className="border-ds-border bg-ds-surface mx-auto max-w-3xl rounded-2xl border p-5 sm:p-8">
            <ReportCleaner />
          </div>
        </section>

        <p className="text-ds-muted mx-auto max-w-3xl px-6 pb-8 text-center text-sm">
          Why rows split and how to stop it:{' '}
          <Link
            href="/blog/ga4-campaign-names-split-by-capital-letters"
            className="text-ds-accent-strong underline"
          >
            read the guide
          </Link>
          .
        </p>

        <FaqSection
          items={FAQ}
          title="Report cleaner questions"
          intro="Why rows split, what is merged, and what stays the same in GA4."
          ask={false}
        />

        <p className="text-ds-muted border-ds-border border-t px-6 py-8 text-center font-mono text-xs">
          Free tool by Adesh Shukla — fully client-side, nothing you enter here is sent anywhere.{' '}
          <CaseStudyLink slug="utm-report-cleaner" />
        </p>
      </main>
    </>
  )
}
