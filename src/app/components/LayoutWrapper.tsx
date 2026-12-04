'use client'

import { usePathname } from 'next/navigation'
import AIReceptionist from './AIReceptionist'

export default function LayoutWrapper({
  navbar,
  footer,
  children,
}: {
  navbar: React.ReactNode
  footer: React.ReactNode
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isEmbed = pathname?.startsWith('/embed')

  if (isEmbed) {
    return <div className="bg-transparent min-h-screen">{children}</div>
  }

  return (
    <div className="bg-slate-950 text-white min-h-screen flex flex-col">
      {navbar}
      <div className="flex-grow">{children}</div>
      {footer}
      <AIReceptionist />
    </div>
  )
}
