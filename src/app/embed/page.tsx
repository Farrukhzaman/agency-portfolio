import AIReceptionist from '../components/AIReceptionist'

export default async function EmbedPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>
}) {
  const { client } = await searchParams
  return (
    <div className="min-h-screen bg-transparent">
      <AIReceptionist clientId={client || 'default'} />
    </div>
  )
}
