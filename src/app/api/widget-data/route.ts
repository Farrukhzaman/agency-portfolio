import { NextResponse } from 'next/server'
import { getUniversalSiteData } from '@/lib/websiteReader'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const siteUrl = searchParams.get('siteUrl')

  if (!siteUrl) {
    return NextResponse.json({ quickButtons: [] })
  }

  const { quickButtons } = await getUniversalSiteData(siteUrl)
  return NextResponse.json({ quickButtons })
}
