'use client'

import type { Module } from '@/types'
import { cn } from '@/lib/utils'
import { ExternalLink } from 'lucide-react'
import Image from 'next/image'

interface CTARendererProps {
  module: Module
  pageId: string
}

function isModuleVisible(module: Module): boolean {
  if (module.status === 'archived') return false
  if (module.status === 'draft') return false

  const now = new Date()
  if (module.scheduled_start && new Date(module.scheduled_start) > now) return false
  if (module.scheduled_end && new Date(module.scheduled_end) < now) return false

  return true
}

async function trackClick(pageId: string, moduleId: string) {
  try {
    await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageId, moduleId }),
    })
  } catch {
    // silent
  }
}

export function CTARenderer({ module, pageId }: CTARendererProps) {
  if (!isModuleVisible(module)) return null

  function handleClick() {
    trackClick(pageId, module.id)
    if (module.cta_link) {
      window.open(module.cta_link, '_blank', 'noopener,noreferrer')
    }
  }

  if (module.cta_style === 'full_width') {
    return (
      <button
        onClick={handleClick}
        className="group w-full flex items-center gap-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-5 text-white shadow-lg hover:from-indigo-700 hover:to-violet-700 hover:shadow-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
      >
        {module.cta_icon_url && (
          <Image
            src={module.cta_icon_url}
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 rounded-xl object-cover bg-white/20"
          />
        )}
        <div className="flex-1 text-left">
          {module.cta_title && (
            <p className="font-semibold text-base leading-tight">{module.cta_title}</p>
          )}
          {module.cta_description && (
            <p className="text-sm text-white/80 mt-0.5">{module.cta_description}</p>
          )}
        </div>
        <ExternalLink size={18} className="opacity-70 group-hover:opacity-100 transition-opacity" />
      </button>
    )
  }

  if (module.cta_style === 'card') {
    return (
      <button
        onClick={handleClick}
        className="group w-full flex items-center gap-4 rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm hover:border-indigo-200 hover:shadow-md transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] text-left"
      >
        {module.cta_icon_url && (
          <Image
            src={module.cta_icon_url}
            alt=""
            width={44}
            height={44}
            className="h-11 w-11 rounded-xl object-cover border border-gray-100"
          />
        )}
        <div className="flex-1">
          {module.cta_title && (
            <p className="font-semibold text-gray-900 text-sm leading-tight">{module.cta_title}</p>
          )}
          {module.cta_description && (
            <p className="text-xs text-gray-500 mt-0.5">{module.cta_description}</p>
          )}
        </div>
        <ExternalLink
          size={15}
          className="text-gray-300 group-hover:text-indigo-500 transition-colors"
        />
      </button>
    )
  }

  // Default: button style
  return (
    <div className={cn('flex', 'justify-center')}>
      <button
        onClick={handleClick}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg transition-all duration-200 hover:scale-105 active:scale-100"
      >
        {module.cta_icon_url && (
          <Image
            src={module.cta_icon_url}
            alt=""
            width={18}
            height={18}
            className="h-4.5 w-4.5 rounded object-cover"
          />
        )}
        {module.cta_title || 'Cliquez ici'}
        <ExternalLink size={13} />
      </button>
    </div>
  )
}
