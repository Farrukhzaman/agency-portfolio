interface ServiceItem {
  _key: string
  name: string
  description: string
  pricetag?: string
}

export interface ServicesProps {
    _key?: string
    _type: 'servicesBlock'
    title?: string
    subtitle?: string
    services?: ServiceItem[]
  
}

export default function ServicesSection({ data }: {data:ServicesProps}) {
  return (
    <section className="bg-slate-900 text-white py-24 px-6 border-t border-slate-800">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          {data.title && (
            <h2 className="text-3xl md:text-5xl font-bold mb-4">{data.title}</h2>
          )}
          {data.subtitle && (
            <p className="text-slate-400 text-lg">{data.subtitle}</p>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {data.services?.map((item) => (
            <div
              key={item._key}
              className="p-8 rounded-2xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 transition flex flex-col justify-between"
            >
              <div>
                <h3 className="text-xl font-bold mb-3 text-white">
                  {item.name}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  {item.description}
                </p>
              </div>
              {item.pricetag && (
                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs text-slate-500 uppercase">Starting at</span>
                  <span className="text-lg font-bold text-indigo-400">
                    {item.pricetag}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
