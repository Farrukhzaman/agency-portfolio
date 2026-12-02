import { client } from '@/sanity/lib/client'
import PageBuilder, { type PageBlock } from './components/PageBuilder'

interface PageDocument {
  title: string
  pagebuilder?: PageBlock[]
}

const HOME_PAGE_QUERY = `*[_type == "page" && slug.current == "home"]{
  title,
  pagebuilder[]{
    _key,
    _type,
    ...
  }
}`
export const revalidate = 0
export default async function HomePage() {
  const result = await client.fetch<PageDocument[]>(HOME_PAGE_QUERY)
  const pageData = result?.[0]

  if (!pageData) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <p>Sanity Studio mein &quot;home&quot; slug wala page banayein aur Publish karein.</p>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <PageBuilder blocks={pageData.pagebuilder} />
    </main>
  )
}
