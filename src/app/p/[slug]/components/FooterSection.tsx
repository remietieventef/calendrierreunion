import type { FooterCta } from '@/types'
import { Mail, Phone, LifeBuoy, ExternalLink } from 'lucide-react'

function getCtaIcon(url: string) {
  if (url.startsWith('mailto:')) return <Mail size={14} />
  if (url.startsWith('tel:')) return <Phone size={14} />
  if (url.includes('support') || url.includes('help')) return <LifeBuoy size={14} />
  return <ExternalLink size={14} />
}

interface FooterSectionProps {
  ctas: FooterCta[]
  pageTitle?: string
}

export function FooterSection({ ctas, pageTitle }: FooterSectionProps) {
  return (
    <footer className="border-t border-gray-100 pt-8 pb-12 text-center">
      <p className="text-sm font-semibold text-gray-700 mb-4">Une question ?</p>

      {ctas.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
          {ctas.map((cta) => (
            <a
              key={cta.id}
              href={cta.url}
              target={cta.url.startsWith('http') ? '_blank' : undefined}
              rel={cta.url.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:border-indigo-300 hover:text-indigo-600 hover:shadow-md transition-all"
            >
              {getCtaIcon(cta.url)}
              {cta.label}
            </a>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-300">
        {pageTitle ? `${pageTitle} · ` : ''}Créé avec{' '}
        <span className="text-indigo-400 font-medium">PageCraft</span>
      </p>
    </footer>
  )
}
