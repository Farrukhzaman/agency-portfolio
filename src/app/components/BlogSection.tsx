import Link from 'next/link'
import { client } from '@/sanity/lib/client'
import { urlFor } from '@/sanity/lib/image'

export interface BlogBlockProps {
  _key: string
  _type: 'blogBlock'
  title?: string
  subtitle?: string
  postsLimit?: number
}

interface PostCard {
  _id: string
  title: string
  slug: { current: string }
  excerpt?: string
  mainImage?: Parameters<typeof urlFor>[0]
}

export default async function BlogSection({ data }: { data: BlogBlockProps }) {
  const limit = data.postsLimit || 3
  const posts = await client.fetch<PostCard[]>(
    `*[_type == "post"] | order(publishedAt desc)[0...$limit]{
      _id,
      title,
      slug,
      excerpt,
      mainImage
    }`,
    { limit }
  )

  return (
    <section className="bg-slate-950 text-white py-24 px-6 border-t border-slate-800">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-4">
          <div>
            {data.title && (
              <h2 className="text-3xl md:text-5xl font-bold mb-3">{data.title}</h2>
            )}
            {data.subtitle && (
              <p className="text-slate-400 text-lg">{data.subtitle}</p>
            )}
          </div>
          <Link
            href="/blog"
            className="text-sm font-semibold text-indigo-400 hover:text-indigo-300"
          >
            View All Articles →
          </Link>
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
                <h3 className="text-xl font-bold mb-2 group-hover:text-indigo-400 transition">
                  {post.title}
                </h3>
                {post.excerpt && (
                  <p className="text-slate-400 text-sm line-clamp-2 mb-4">{post.excerpt}</p>
                )}
                <span className="mt-auto text-xs font-semibold text-indigo-400">
                  Read More →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
