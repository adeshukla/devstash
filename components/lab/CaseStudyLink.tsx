import Link from 'next/link'

/** Footer link from a Lab tool page to its case study, so the case study is reachable from the tool. */
export function CaseStudyLink({ slug }: { slug: string }) {
  return (
    <Link
      href={`/lab/${slug}/case-study`}
      className="text-ds-accent underline-offset-4 hover:underline"
    >
      Read the case study
    </Link>
  )
}
