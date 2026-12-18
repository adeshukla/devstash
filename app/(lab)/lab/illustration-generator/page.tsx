import { H1_HEADLINE } from '@/lib/utils/typography'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { CaseStudyLink } from '@/components/lab/CaseStudyLink'
import { AnswerSummary } from '@/components/ui/AnswerSummary'
import { LabToolSchema } from '@/components/lab/LabToolSchema'
import { LabTour } from '@/components/lab/LabTour'
import { IllustrationStudio } from '@/components/lab/IllustrationStudio'
import { FaqSection } from '@/components/sections/FaqSection'

const FAQ = [
  {
    question: 'Is this AI image generation?',
    answer:
      'No. People scenes use Open Peeps characters by Pablo Stanley with props drawn for this tool. The tech covers are drawn for this site, and charts, mockups and diagrams are drawn from what you type. There is no image-generation model.',
  },
  {
    question: 'What can I change in an illustration?',
    answer:
      'In people scenes: the script, each person (movement, position, size, pose, expression, hair, glasses and colours), how many people there are, the words and colours in the picture, headline, theme and size. In tech covers: the words in the drawing, its size and position, headline, second line, background, animation speed, colours, theme and size. Charts, device mockups and process diagrams take your own numbers, screenshot or steps, and every preset can be changed.',
  },
  {
    question: 'Can I use the pictures commercially?',
    answer:
      'The character artwork is released as CC0, which allows commercial use without credit. The props and scene layouts are mine: use the pictures you make freely in your own work.',
  },
  {
    question: 'What can I download?',
    answer:
      'An animated SVG or a PNG still, as a scene, social card, slide or square. You can also copy a link that reopens your design, or save it as a session on this device.',
  },
  {
    question: 'Is my work sent anywhere?',
    answer: 'No. The picture is built and exported in your browser.',
  },
]

export const metadata: Metadata = buildMetadata({
  title: 'Free Illustration Maker with SVG Scenes',
  description:
    'Free animated illustrations: people scenes, tech covers, charts, device mockups and process diagrams. Edit them and download SVG or PNG.',
  canonical: '/lab/illustration-generator',
})

export default function IllustrationGeneratorPage() {
  return (
    <>
      <LabToolSchema slug="illustration-generator" path="/lab/illustration-generator" />

      <main className="bg-ds-bg min-h-svh">
        <section className="border-ds-border border-b px-6 py-8 text-center sm:py-12">
          <div className="mx-auto max-w-2xl">
            <p className="text-ds-accent mb-4 font-mono text-sm">ILLUSTRATION GENERATOR</p>
            <h1 className={`${H1_HEADLINE}`}>Pick a scene, make it yours.</h1>
            <p className="text-ds-muted mt-4 text-lg leading-relaxed">
              People scenes, tech covers, charts, device mockups and process diagrams. Make one
              yours, then download SVG or PNG.
            </p>
            <LabTour slug="illustration-generator" />
          </div>
        </section>

        <AnswerSummary
          question="Is this AI image generation?"
          facts={[{ label: 'Case study', href: '/lab/illustration-generator/case-study' }]}
          width="max-w-5xl"
        >
          No. People scenes use Open Peeps characters by Pablo Stanley with props drawn for this
          tool. Tech covers, charts, mockups and diagrams are drawn from what you type. There is no
          image-generation model.
        </AnswerSummary>

        <section className="px-4 py-8 sm:px-6 sm:py-12">
          <div className="border-ds-border bg-ds-surface mx-auto max-w-[1440px] rounded-2xl border p-3 sm:p-6">
            <IllustrationStudio />
          </div>
        </section>

        <section className="border-ds-border border-t px-6 py-16">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-ds-text mb-4 text-xl font-bold">How this actually works</h2>
            <p className="text-ds-muted leading-relaxed">
              The people are layered artwork from Open Peeps: a body pose, hair, face, beard and
              glasses, each drawn as SVG. The tool masks parts of each body so skin, top and
              trousers can be coloured separately, then places the people among boards, tables,
              charts and other props. The tech covers are the hand-built scenes used on this
              site&apos;s own blog and project cards, recoloured through the same colour tokens. The
              animation is CSS inside the SVG, so it keeps moving where you paste it, and it stops
              for people who ask for reduced motion. It does not draw from a description: you pick a
              scene and change it. In talking scenes the mouth, head and one pointing arm move in
              time with your script; legs and bodies stay in their pose.
            </p>
          </div>
        </section>

        <FaqSection
          items={FAQ}
          title="Illustration generator questions"
          intro="What you can change, how you may use the pictures, and what it does not do."
          ask={false}
        />

        <p className="text-ds-muted border-ds-border border-t px-6 py-8 text-center font-mono text-xs">
          Free tool by Adesh Shukla. Characters from Open Peeps by Pablo Stanley (CC0).{' '}
          <CaseStudyLink slug="illustration-generator" />
        </p>
      </main>
    </>
  )
}
