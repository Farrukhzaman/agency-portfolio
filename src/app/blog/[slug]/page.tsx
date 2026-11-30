import { notFound } from 'next/navigation'
import Link from 'next/link'
import { PortableText, type PortableTextBlock } from '@portabletext/react'
import { client } from '@/sanity/lib/client'
import { urlFor } from '@/sanity/lib/image'

interface SinglePost {
  title: string
  publishedAt?: string
  mainImage?: Parameters<typeof urlFor>
  body?: PortableTextBlock[]
}

const SINGLE_POST_QUERY = `*[_type == "post" && slug.current == $slug]{
  title,
  publishedAt,
  mainImage,
  body
}`

export default async function SinglePostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const result = await client.fetch<SinglePost[]>(SINGLE_POST_QUERY, { slug })
  const post = result.at(0)

  if (!post) {
    notFound()
  }

  return (
    <article className="min-h-screen bg-slate-950 text-white py-20 px-6">
      <div className="max-w-3xl mx-auto">
        <Link href="/blog" className="text-sm text-indigo-400 hover:underline mb-8 inline-block">
          ← Back to Blog
        </Link>

        <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-6">
          {post.title}
        </h1>

        {post.mainImage && (
          <div className="rounded-2xl overflow-hidden border border-slate-800 mb-10">
            <img
              src={urlFor(post.mainImage).width(1000).url()}
              alt={post.title}
              className="w-full h-auto object-cover"
            />
          </div>
        )}

        <div className="space-y-6 text-slate-300 leading-relaxed text-lg">
          {post.body && <PortableText value={post.body} />}
        </div>
      </div>
    </article>
  )
}
