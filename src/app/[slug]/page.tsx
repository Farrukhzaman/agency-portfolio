import { notFound } from 'next/navigation'
import { client } from '@/sanity/lib/client'
import PageBuilder, { type PageBlock } from '../components/PageBuilder'

interface PageDocument {
  title: string
  pagebuilder?: PageBlock[]
}

const PAGE_QUERY = `*[_type == "page" && slug.current == $slug]{
  title,
  pagebuilder[]{
    _key,
    _type,
    ...
  }
}`

export default async function DynamicPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const result = await client.fetch<PageDocument[]>(PAGE_QUERY, { slug })
  const pageData = result.at(0)

  if (!pageData) {
    notFound()
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <PageBuilder blocks={pageData.pagebuilder} />
    </main>
  )
}
