import Link from 'next/link'
import { client } from '@/sanity/lib/client'
import { urlFor } from '@/sanity/lib/image'

interface PostCard {
  _id: string
  title: string
  slug: { current: string }
  publishedAt?: string
  excerpt?: string
  mainImage?: Parameters<typeof urlFor>
}

const POSTS_QUERY = `*[_type == "post"] | order(publishedAt desc){
  _id,
  title,
  slug,
  publishedAt,
  excerpt,
  mainImage
}`
export const revalidate = 0

export default async function BlogPage() {
  const posts = await client.fetch<PostCard[]>(POSTS_QUERY)

  return (
    <main className="min-h-screen bg-slate-950 text-white py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-14">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Latest Insights</h1>
          <p className="text-slate-400 text-lg">Guides on AI, Next.js, and modern web architecture.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {posts.map((post) => (
            <Link
              key={post._id}
              href={`/blog/${post.slug.current}`}
              className="group rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden hover:border-indigo-500/50 transition flex flex-col"
            >
              {post.mainImage && (
                <img
                  src={urlFor(post.mainImage).width(600).height(340).url()}
                  alt={post.title}
                  className="w-full h-48 object-cover group-hover:scale-105 transition duration-300"
                />
              )}
              <div className="p-6 flex flex-col flex-grow">
                <h2 className="text-xl font-bold mb-2 group-hover:text-indigo-400 transition">
                  {post.title}
                </h2>
                {post.excerpt && (
                  <p className="text-slate-400 text-sm line-clamp-3 mb-4">{post.excerpt}</p>
                )}
                <span className="mt-auto text-xs font-semibold text-indigo-400">
                  Read Article →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
