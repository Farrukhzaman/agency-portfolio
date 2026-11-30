import type { SiteSettingsData } from './Navbar'

export default function Footer({ settings }: { settings?: SiteSettingsData }) {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 py-12 px-6 text-center text-slate-400 text-sm">
      <div className="max-w-6xl mx-auto">
        <p>{settings?.footerText || `© ${new Date().getFullYear()} All rights reserved.`}</p>
      </div>
    </footer>
  )
}
