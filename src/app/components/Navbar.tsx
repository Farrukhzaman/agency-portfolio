import Link from 'next/link'

interface NavLink {
  _key: string
  label: string
  href: string
}

export interface SiteSettingsData {
  brandName?: string
  navLinks?: NavLink[]
  ctaButtonText?: string
  ctaButtonLink?: string
  footerText?: string
}

export default function Navbar({ settings }: { settings?: SiteSettingsData }) {
  return (
    <header className="sticky top-0 z-50 bg-slate-950/85 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="text-xl font-extrabold tracking-tight text-white">
          {settings?.brandName || 'NexGen AI'}
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {settings?.navLinks?.map((link) => (
            <Link
              key={link._key}
              href={link.href || '/'}
              className="text-sm font-medium text-slate-300 hover:text-indigo-400 transition"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {settings?.ctaButtonText && (
          <Link
            href={settings.ctaButtonLink || '/'}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition"
          >
            {settings.ctaButtonText}
          </Link>
        )}
      </div>
    </header>
  )
}
