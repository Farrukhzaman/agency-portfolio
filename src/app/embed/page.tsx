import AIReceptionist from '../components/AIReceptionist'

export default async function EmbedPage({
  searchParams,
}: {
  searchParams: Promise<{ siteUrl?: string }>
}) {
  const { siteUrl } = await searchParams
  return (
    <div className="min-h-screen bg-transparent">
      <AIReceptionist siteUrl={siteUrl} />
    </div>
  )
}
