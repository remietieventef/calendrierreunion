'use client'

import { useState } from 'react'
import type { Page } from '@/types'
import { ColorPicker } from '@/components/ui/ColorPicker'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib/utils'
import { Upload, X } from 'lucide-react'
import Image from 'next/image'

const FONT_OPTIONS = [
  { value: 'Inter', label: 'Inter' },
  { value: 'Poppins', label: 'Poppins' },
  { value: 'Roboto', label: 'Roboto' },
  { value: 'Playfair Display', label: 'Playfair Display' },
  { value: 'Montserrat', label: 'Montserrat' },
]

interface PageSettingsPanelProps {
  settings: Partial<Page>
  onChange: (settings: Partial<Page>) => void
}

function UploadField({
  label,
  value,
  onChange,
  accept = 'image/*',
}: {
  label: string
  value?: string | null
  onChange: (url: string | null) => void
  accept?: string
}) {
  const [uploading, setUploading] = useState(false)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const json = await res.json()
      if (json.url) onChange(json.url)
    } catch {
      // silent
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      {value ? (
        <div className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
          <Image
            src={value}
            alt={label}
            width={300}
            height={100}
            className="w-full h-24 object-cover"
          />
          <button
            onClick={() => onChange(null)}
            className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-white/90 text-gray-600 hover:text-red-500 hover:bg-white shadow-sm transition-colors"
          >
            <X size={12} />
          </button>
        </div>
      ) : (
        <label className={cn(
          'flex flex-col items-center justify-center gap-2 h-20 rounded-xl border-2 border-dashed border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/30 cursor-pointer transition-all',
          uploading && 'opacity-50 cursor-not-allowed'
        )}>
          <Upload size={16} className="text-gray-400" />
          <span className="text-xs text-gray-400">
            {uploading ? 'Envoi...' : 'Cliquez pour télécharger'}
          </span>
          <input
            type="file"
            accept={accept}
            onChange={handleFile}
            disabled={uploading}
            className="hidden"
          />
        </label>
      )}
    </div>
  )
}

export function PageSettingsPanel({ settings, onChange }: PageSettingsPanelProps) {
  return (
    <div className="flex flex-col gap-5 overflow-y-auto flex-1 px-4 py-4">
      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Médias
        </h3>
        <div className="flex flex-col gap-4">
          <UploadField
            label="Logo"
            value={settings.logo_url}
            onChange={(url) => onChange({ logo_url: url ?? undefined })}
          />
          <UploadField
            label="Image d'en-tête"
            value={settings.header_image_url}
            onChange={(url) => onChange({ header_image_url: url ?? undefined })}
          />
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Couleurs
        </h3>
        <div className="flex flex-col gap-3">
          <ColorPicker
            label="Couleur de fond"
            value={settings.bg_color ?? '#ffffff'}
            onChange={(color) => onChange({ bg_color: color })}
          />
          <ColorPicker
            label="Couleur du texte"
            value={settings.text_color ?? '#111827'}
            onChange={(color) => onChange({ text_color: color })}
          />
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Typographie
        </h3>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Police</label>
          <select
            value={settings.font_family ?? 'Inter'}
            onChange={(e) => onChange({ font_family: e.target.value })}
            className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          SEO
        </h3>
        <div className="flex flex-col gap-3">
          <Input
            label="Titre SEO"
            placeholder="Titre pour les moteurs de recherche"
            value={settings.seo_title ?? ''}
            onChange={(e) => onChange({ seo_title: e.target.value })}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Méta-description</label>
            <textarea
              rows={3}
              placeholder="Description pour les moteurs de recherche (160 caractères max)"
              value={settings.seo_description ?? ''}
              onChange={(e) => onChange({ seo_description: e.target.value })}
              maxLength={160}
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 shadow-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-400"
            />
            <p className="text-xs text-gray-400 text-right">
              {(settings.seo_description ?? '').length}/160
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
