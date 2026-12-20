// components/blog/RelatedPosts.tsx
import { type BlogPost } from '@/types/blog'
import { BlogCard } from './BlogCard'

interface RelatedPostsProps {
  posts: BlogPost[]
}

export function RelatedPosts({ posts }: RelatedPostsProps) {
  if (posts.length === 0) return null

  return (
    <section>
      <h2 className="text-ds-text mb-6 font-sans text-xl font-semibold">Related Posts</h2>
      <div className="snap-row sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:p-0 lg:grid-cols-3">
        {posts.map((post) => (
          <div key={post.slug} className="snap-item sm:w-auto">
            <BlogCard post={post} compact />
          </div>
        ))}
      </div>
    </section>
  )
}
