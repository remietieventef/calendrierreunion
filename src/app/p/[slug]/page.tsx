import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { PageWithRelations, Module } from '@/types'
import { CTARenderer } from './components/CTARenderer'
import { ImageRenderer } from './components/ImageRenderer'
import { SocialLinksBar } from './components/SocialLinksBar'
import { FooterSection } from './components/FooterSection'
import { QRCodeSVG } from 'qrcode.react'
import Image from 'next/image'

interface Props {
  params: Promise<{ slug: string }>
}

async function getPage(slug: string): Promise<PageWithRelations | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('pages')
    .select(`
      *,
      sections (
        *,
        modules (*)
      ),
      social_links (*),
      footer_ctas (*)
    `)
    .eq('slug', slug)
    .eq('is_published', true)
    .single()

  if (error || !data) return null
  return data as PageWithRelations
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = await getPage(slug)
  if (!page) return { title: 'Page introuvable' }

  return {
    title: page.seo_title ?? page.title,
    description: page.seo_description ?? undefined,
    openGraph: {
      title: page.seo_title ?? page.title,
      description: page.seo_description ?? undefined,
      images: page.header_image_url ? [page.header_image_url] : [],
    },
  }
}

export default async function PublicPage({ params }: Props) {
  const { slug } = await params
  const page = await getPage(slug)

  if (!page) notFound()

  const pageUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? 'https://pagecraft.app'}/p/${slug}`

  const sortedSections = [...(page.sections ?? [])].sort(
    (a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)
  )

  const enabledSocialLinks = (page.social_links ?? []).filter((l) => l.url)

  const sortedFooterCtas = [...(page.footer_ctas ?? [])].sort(
    (a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)
  )

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: page.bg_color ?? '#ffffff',
        color: page.text_color ?? '#111827',
        fontFamily: page.font_family ?? 'Inter',
      }}
    >
      <div className="max-w-xl mx-auto px-4 pb-8">
        {/* Header */}
        <header className="relative mb-8">
          {/* Header image */}
          {page.header_image_url ? (
            <div className="relative h-48 sm:h-56 -mx-4 overflow-hidden">
              <Image
                src={page.header_image_url}
                alt={page.title}
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/20" />
            </div>
          ) : (
            <div className="h-32 -mx-4 bg-gradient-to-br from-indigo-600 to-violet-600" />
          )}

          {/* Logo + title */}
          <div className="relative -mt-10 px-2 text-center">
            {page.logo_url && (
              <div className="relative inline-block mb-4">
                <Image
                  src={page.logo_url}
                  alt={`${page.title} logo`}
                  width={80}
                  height={80}
                  className="h-20 w-20 rounded-2xl object-contain bg-white border-4 border-white shadow-xl mx-auto"
                />
              </div>
            )}
            <h1
              className="text-2xl sm:text-3xl font-bold leading-tight mt-2"
              style={{ color: page.text_color ?? '#111827' }}
            >
              {page.title}
            </h1>
          </div>
        </header>

        {/* Social links */}
        {enabledSocialLinks.length > 0 && (
          <div className="mb-8">
            <SocialLinksBar links={enabledSocialLinks} />
          </div>
        )}

        {/* Sections */}
        <div className="space-y-8">
          {sortedSections.map((section) => {
            const sortedModules = [...(section.modules ?? [])].sort(
              (a: Module, b: Module) => (a.order_index ?? 0) - (b.order_index ?? 0)
            )

            if (sortedModules.length === 0) return null

            return (
              <section key={section.id}>
                {section.title && section.title !== 'Nouvelle section' && (
                  <h2
                    className="text-lg font-semibold mb-4"
                    style={{ color: page.text_color ?? '#111827' }}
                  >
                    {section.title}
                  </h2>
                )}
                <div className="space-y-3">
                  {sortedModules.map((module: Module) => {
                    if (module.type === 'cta') {
                      return (
                        <CTARenderer
                          key={module.id}
                          module={module}
                          pageId={page.id}
                        />
                      )
                    }
                    if (module.type === 'image') {
                      return <ImageRenderer key={module.id} module={module} />
                    }
                    return null
                  })}
                </div>
              </section>
            )
          })}
        </div>

        {/* QR Code section */}
        <div className="mt-12 flex flex-col items-center gap-3 py-8 border-t border-gray-100">
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">
            Partager cette page
          </p>
          <div className="p-4 bg-white rounded-2xl shadow-md border border-gray-100">
            <QRCodeSVG
              value={pageUrl}
              size={120}
              bgColor="#ffffff"
              fgColor="#1e1b4b"
              level="M"
              includeMargin={false}
            />
          </div>
          <p className="text-xs text-gray-400 max-w-[200px] text-center break-all">
            {pageUrl}
          </p>
        </div>

        {/* Footer */}
        <FooterSection ctas={sortedFooterCtas} pageTitle={page.title} />
      </div>
    </div>
  )
}
