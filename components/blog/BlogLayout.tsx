import type { ReactNode } from 'react'
import { BlogFilter } from '@/components/blog/BlogFilter'
import { getAllCategories, getAllTags } from '@/lib/markdown/blog'

/** Filter bar on top on phones, left sidebar at lg. Shared by every blog listing. */
export function BlogLayout({
  selectedCategory,
  selectedTag,
  children,
}: {
  selectedCategory?: string
  selectedTag?: string
  children: ReactNode
}) {
  return (
    <section className="py-16">
      <div className="max-w-site mx-auto px-6">
        <div className="flex flex-col lg:grid lg:grid-cols-[240px_1fr] lg:gap-10">
          <aside className="mb-6 lg:mb-0">
            <BlogFilter
              categories={getAllCategories()}
              tags={getAllTags()}
              selectedCategory={selectedCategory}
              selectedTag={selectedTag}
            />
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </section>
  )
}
