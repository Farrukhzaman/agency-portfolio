import Link from 'next/link'
import { urlFor } from '@/sanity/lib/image'
type SanityImage = Parameters<typeof urlFor>[0]

export interface HeroProps {
    _key?: string
    _type: 'heroBlock'
    badge?: string
    heading: string
    subheading?: string
    CTAText?: string
    CTALink?: string
    image?: SanityImage
}

export default function HeroSection({ data }: {data : HeroProps}) {
  return (
    <section className="relative overflow-hidden bg-slate-950 text-white py-24 px-6">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
        <div>
          {data.badge && (
            <span className="inline-block px-4 py-1.5 mb-6 text-xs font-semibold tracking-wider text-indigo-400 uppercase bg-indigo-950/80 border border-indigo-800 rounded-full">
              {data.badge}
            </span>
          )}
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6">
            {data.heading}
          </h1>
          {data.subheading && (
            <p className="text-lg text-slate-400 mb-8 leading-relaxed">
              {data.subheading}
            </p>
          )}
          {data.CTAText && (
            <Link
              href={data.CTALink || '#'}
              className="inline-block px-8 py-4 text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition shadow-lg shadow-indigo-600/30"
            >
              {data.CTAText}
            </Link>
          )}
        </div>

        {data.image && (
          <div className="relative rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
            <img
              src={urlFor(data.image).width(800).url()}
              alt={data.heading}
              className="w-full h-auto object-cover"
            />
          </div>
        )}
      </div>
    </section>
  )
}
