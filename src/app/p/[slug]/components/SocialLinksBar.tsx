import type { SocialLink } from '@/types'
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaTiktok,
  FaXTwitter,
  FaYoutube,
  FaGlobe,
} from 'react-icons/fa6'

const PLATFORM_CONFIG: Record<
  string,
  { icon: React.ComponentType<{ size?: number; className?: string }>; color: string; label: string }
> = {
  facebook: { icon: FaFacebook, color: '#1877F2', label: 'Facebook' },
  instagram: { icon: FaInstagram, color: '#E4405F', label: 'Instagram' },
  linkedin: { icon: FaLinkedin, color: '#0A66C2', label: 'LinkedIn' },
  tiktok: { icon: FaTiktok, color: '#000000', label: 'TikTok' },
  twitter: { icon: FaXTwitter, color: '#000000', label: 'X / Twitter' },
  youtube: { icon: FaYoutube, color: '#FF0000', label: 'YouTube' },
  website: { icon: FaGlobe, color: '#6366F1', label: 'Site web' },
}

interface SocialLinksBarProps {
  links: SocialLink[]
}

export function SocialLinksBar({ links }: SocialLinksBarProps) {
  const enabledLinks = links.filter((l) => l.url)

  if (enabledLinks.length === 0) return null

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {enabledLinks.map((link) => {
        const config = PLATFORM_CONFIG[link.platform]
        if (!config) return null
        const Icon = config.icon

        return (
          <a
            key={link.id ?? link.platform}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={config.label}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition-all duration-200 hover:scale-110 active:scale-100"
            style={{ color: config.color }}
          >
            <Icon size={20} />
          </a>
        )
      })}
    </div>
  )
}
