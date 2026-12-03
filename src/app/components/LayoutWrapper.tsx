'use client'

import { usePathname } from 'next/navigation'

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
    return <>{children}</>
  }

  return (
    <>
      {navbar}
      <div className="flex-grow">{children}</div>
      {footer}
    </>
  )
}
