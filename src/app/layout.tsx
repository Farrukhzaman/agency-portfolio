import type { Metadata } from 'next'
import './globals.css'
import { client } from '@/sanity/lib/client'
import Navbar, { type SiteSettingsData } from './components/Navbar'
import Footer from './components/Footer'
import AIReceptionist from './components/AIReceptionist'
import LayoutWrapper from './components/LayoutWrapper'

export const metadata: Metadata = {
  title: 'Modern AI & Web Agency',
  description: 'High-converting Next.js & Sanity websites',
}

const SETTINGS_QUERY = `*[_type == "siteSettings"]{
  brandName,
  navLinks[]{ _key, label, href },
  ctaButtonText,
  ctaButtonLink,
  footerText
}`

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const settingsResult = await client.fetch<SiteSettingsData[]>(SETTINGS_QUERY)
  const settings = settingsResult.at(0)

  return (
    <html lang="en">
      <body className="bg-slate-950 text-white antialiased flex flex-col min-h-screen">
        <LayoutWrapper
          navbar={<Navbar settings={settings} />}
          footer={<Footer settings={settings} />}
        >
          {children}
        </LayoutWrapper>
        <AIReceptionist />
      </body>
    </html>
  )
}
