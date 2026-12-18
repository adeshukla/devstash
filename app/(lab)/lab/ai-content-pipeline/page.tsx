import { H1_HEADLINE } from '@/lib/utils/typography'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { AnswerSummary } from '@/components/ui/AnswerSummary'
import { LabToolSchema } from '@/components/lab/LabToolSchema'
import { AiContentPipeline } from '@/components/lab/AiContentPipeline'
import { FaqSection } from '@/components/sections/FaqSection'

const FAQ = [
  {
    question: 'What does each step do?',
    answer:
      'Step one writes a first draft of the page type you chose. Step two copy-edits it to remove common AI phrases. Step three produces the title, slug, description, category, tags and reading time as SEO fields. It then lays the result out in five designed page styles.',
  },
  {
    question: 'Will the text pass as human-written or beat AI detectors?',
    answer:
      'That is not what it tries to do. It leaves [TODO] markers wherever only you know the facts, such as real numbers, code or experience, and it never invents a voice or credentials. Fill the markers with real details before you publish.',
  },
  {
    question: 'How many free runs do I get?',
    answer:
      'A few per day in your browser, with no signup. After that you can paste your own Groq API key to keep going.',
  },
  {
    question: 'What happens to my API key?',
    answer: 'It is used only for that one request. It is never logged or stored.',
  },
  {
    question: 'Which model does it use?',
    answer:
      'A model hosted on Groq. If Groq is unavailable it falls back automatically to Cerebras, so a run can still finish.',
  },
  {
    question: 'Is the result ready to publish?',
    answer:
      'Treat it as a scaffold. Read it, replace every [TODO] with something true, and edit it in your own voice first.',
  },
]

export const metadata: Metadata = buildMetadata({
  title: 'AI Blog Draft Generator: Draft, Edit, SEO Fields',
  description:
    'A live LLM pipeline that writes marketing, service, sales and other pages honestly: draft, copy-edit, SEO fields and five designed pages, token use shown.',
  canonical: '/lab/ai-content-pipeline',
})

export default function AiContentPipelinePage() {
  return (
    <>
      <LabToolSchema
        slug="ai-content-pipeline"
        path="/lab/ai-content-pipeline"
        title="AI Blog Draft Generator"
        description="A live 3-step LLM pipeline: scaffold an honest draft that marks where you add real code and numbers, run a copy-edit pass to strip AI-tell phrases, and produce SEO frontmatter."
      />

      <main className="bg-ds-bg min-h-svh">
        <section className="border-ds-border border-b px-6 py-20 text-center sm:py-24">
          <div className="mx-auto max-w-2xl">
            <p className="text-ds-accent mb-4 font-mono text-sm">AI CONTENT PIPELINE</p>
            <h1 className={`${H1_HEADLINE}`}>
              Watch an agent write, rewrite, and ship its own frontmatter.
            </h1>
            <p className="text-ds-muted mt-6 text-lg leading-relaxed">
              A real 3-step Groq LLM chain, not a mockup: an honest scaffold that marks where you
              add real code and numbers instead of faking them, a copy-edit pass that strips AI-tell
              phrases, and SEO frontmatter generation — with token usage, latency, and a live eval
              shown for every step.
            </p>
          </div>
        </section>

        <AnswerSummary question="What does the AI content pipeline do?" width="max-w-5xl">
          It runs a real three-step Groq chain: a first draft, a copy-edit that removes common AI
          phrases, then SEO frontmatter, and lays the result out in five designed page styles. It
          does not try to pass AI detectors: it leaves [TODO] markers wherever only you know the
          facts, so you add real details before publishing.
        </AnswerSummary>

        <section className="px-6 py-16">
          <div className="border-ds-border bg-ds-surface mx-auto max-w-4xl rounded-2xl border p-8">
            <AiContentPipeline />
          </div>
        </section>

        <section className="border-ds-border border-t px-6 py-16">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-ds-text mb-4 text-xl font-bold">
              Why a copy-edit pass, and why measure it
            </h2>
            <p className="text-ds-muted leading-relaxed">
              First drafts from an LLM tend to lean on the same tells — “in conclusion”, “delve
              into”, “leverage”, “comprehensive”. The second call is a targeted copy-edit instructed
              to avoid that exact list, and the metrics panel counts how many of those phrases show
              up before and after — a small, concrete eval instead of just trusting that it worked.
            </p>
          </div>
        </section>

        <section className="border-ds-border border-t px-6 py-16">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-ds-text mb-4 text-xl font-bold">What actually happens on submit</h2>
            <p className="text-ds-muted leading-relaxed">
              Your content type, topic, keywords, tone, and length go to a Next.js route handler,
              which makes three sequential calls to Groq’s{' '}
              <code className="text-ds-accent">openai/gpt-oss-20b</code> model — scaffold,
              copy-edit, then a JSON call for the title, slug, description, category and tags. You
              choose what it writes: a marketing page, a service offering, a sales page, a product
              launch, a company overview, an explainer, a case study, an event page or a technical
              article. The scaffold step is told to leave{' '}
              <code className="text-ds-accent">[TODO: …]</code> placeholders wherever it would
              otherwise have to invent a price, a client, a result, a date, a benchmark or personal
              experience — an honest draft you finish, not fake content you publish. Nothing is
              saved anywhere; the output only exists in your browser for this run.
            </p>
            <p className="text-ds-muted mt-4 leading-relaxed">
              With “also build a landing page” on (the default), a 4th call writes only the page
              copy, as validated JSON restating the article. The page itself is rendered from five
              hand-built designs — editorial, product split, bento, minimal and bold — each with its
              own type and palette, icons and an illustration that fit the kind of page, the full
              copy-edited content and a contact section that opens a drafted email. All five come
              back from one run, responsive down to 300px, so you can switch styles and download the
              one you want without spending more tokens.
            </p>
          </div>
        </section>

        <FaqSection
          items={FAQ}
          title="AI content pipeline questions"
          intro="What each step does, what it will not do, and what happens to your key."
          ask={false}
        />

        <p className="text-ds-muted border-ds-border border-t px-6 py-8 text-center font-mono text-xs">
          Free tool by Adesh Shukla — runs a real 3-step Groq LLM pipeline server-side. A few free
          runs per day, no signup; after that, paste your own Groq API key (never logged or stored,
          used only for that request).
        </p>
      </main>
    </>
  )
}
