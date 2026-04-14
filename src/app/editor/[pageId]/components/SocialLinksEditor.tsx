'use client'

import type { SocialLink, SocialPlatform } from '@/types'
import { cn } from '@/lib/utils'
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaTiktok,
  FaXTwitter,
} from 'react-icons/fa6'

// Extended social link for editor state (includes enabled toggle)
interface SocialLinkState {
  platform: SocialPlatform
  url: string
  enabled: boolean
}

const PLATFORMS = [
  {
    id: 'facebook',
    label: 'Facebook',
    icon: FaFacebook,
    color: '#1877F2',
    placeholder: 'https://facebook.com/votreprofil',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    icon: FaInstagram,
    color: '#E4405F',
    placeholder: 'https://instagram.com/votreprofil',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    icon: FaLinkedin,
    color: '#0A66C2',
    placeholder: 'https://linkedin.com/in/votreprofil',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    icon: FaTiktok,
    color: '#000000',
    placeholder: 'https://tiktok.com/@votreprofil',
  },
  {
    id: 'twitter',
    label: 'X / Twitter',
    icon: FaXTwitter,
    color: '#000000',
    placeholder: 'https://x.com/votreprofil',
  },
]

interface SocialLinksEditorProps {
  links: Partial<SocialLink>[]
  onChange: (links: Partial<SocialLink>[]) => void
}

export function SocialLinksEditor({ links, onChange }: SocialLinksEditorProps) {
  function getLinkForPlatform(platformId: string): Partial<SocialLink> | undefined {
    return links.find((l) => l.platform === platformId)
  }

  function setLinkUrl(platformId: string, url: string) {
    const existing = getLinkForPlatform(platformId)
    if (existing) {
      onChange(links.map((l) => (l.platform === platformId ? { ...l, url } : l)))
    } else {
      onChange([...links, { platform: platformId as SocialLink['platform'], url }])
    }
  }

  function togglePlatform(platformId: string, enabled: boolean) {
    if (!enabled) {
      onChange(links.filter((l) => l.platform !== platformId))
    } else {
      const existing = getLinkForPlatform(platformId)
      if (!existing) {
        onChange([...links, { platform: platformId as SocialLink['platform'], url: '' }])
      }
    }
  }

  return (
    <div className="space-y-3 px-4 py-4">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
        Réseaux sociaux
      </h3>
      <div className="space-y-2">
        {PLATFORMS.map((platform) => {
          const link = getLinkForPlatform(platform.id)
          const isEnabled = !!link
          const Icon = platform.icon

          return (
            <div
              key={platform.id}
              className={cn(
                'rounded-2xl border p-3 transition-all',
                isEnabled ? 'border-gray-200 bg-white shadow-sm' : 'border-gray-100 bg-gray-50'
              )}
            >
              <div className="flex items-center gap-3 mb-2">
                {/* Platform icon + toggle */}
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl flex-shrink-0"
                  style={{ backgroundColor: isEnabled ? platform.color + '15' : '#f3f4f6' }}
                >
                  <Icon
                    size={18}
                    style={{ color: isEnabled ? platform.color : '#9ca3af' }}
                  />
                </div>

                <span className={cn(
                  'flex-1 text-sm font-medium',
                  isEnabled ? 'text-gray-900' : 'text-gray-400'
                )}>
                  {platform.label}
                </span>

                {/* Toggle */}
                <button
                  onClick={() => togglePlatform(platform.id, !isEnabled)}
                  className={cn(
                    'relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1',
                    isEnabled ? 'bg-indigo-600' : 'bg-gray-200'
                  )}
                >
                  <span
                    className={cn(
                      'inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform',
                      isEnabled ? 'translate-x-4' : 'translate-x-1'
                    )}
                  />
                </button>
              </div>

              {isEnabled && (
                <input
                  type="url"
                  placeholder={platform.placeholder}
                  value={link?.url ?? ''}
                  onChange={(e) => setLinkUrl(platform.id, e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors placeholder-gray-400"
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
