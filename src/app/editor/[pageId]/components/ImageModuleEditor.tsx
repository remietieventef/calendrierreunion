'use client'

import { useState } from 'react'
import type { Module } from '@/types'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { Trash2, Image as ImageIcon, AlignLeft, AlignCenter, AlignRight, Upload } from 'lucide-react'

const ALIGNMENT_OPTIONS = [
  { value: 'left', label: 'Gauche', icon: AlignLeft },
  { value: 'center', label: 'Centre', icon: AlignCenter },
  { value: 'right', label: 'Droite', icon: AlignRight },
]

const FORMAT_OPTIONS = [
  { value: 'square', label: 'Carré', className: 'aspect-square w-full rounded-lg' },
  { value: 'round', label: 'Rond', className: 'aspect-square w-full rounded-full' },
  { value: 'banner', label: 'Bannière', className: 'aspect-[3/1] w-full rounded-lg' },
]

interface ImageModuleEditorProps {
  module: Module
  onChange: (data: Partial<Module>) => void
  onDelete: () => void
}

export function ImageModuleEditor({ module, onChange, onDelete }: ImageModuleEditorProps) {
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [uploading, setUploading] = useState(false)

  function handleDelete() {
    if (!deleteConfirm) {
      setDeleteConfirm(true)
      setTimeout(() => setDeleteConfirm(false), 3000)
      return
    }
    onDelete()
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const json = await res.json()
      if (json.url) onChange({ image_url: json.url })
    } catch {
      // silent
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-violet-50 flex items-center justify-center">
            <ImageIcon size={14} className="text-violet-600" />
          </div>
          <span className="text-sm font-semibold text-gray-700">Image</span>
        </div>
        <Button
          variant={deleteConfirm ? 'danger' : 'ghost'}
          size="sm"
          onClick={handleDelete}
        >
          <Trash2 size={13} />
          {deleteConfirm ? 'Confirmer ?' : ''}
        </Button>
      </div>

      {/* Image URL + upload */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700">Image</label>
        <div className="flex gap-2">
          <input
            type="url"
            placeholder="https://..."
            value={module.image_url ?? ''}
            onChange={(e) => onChange({ image_url: e.target.value })}
            className="flex-1 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400"
          />
          <label className={cn(
            'flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm cursor-pointer hover:bg-gray-50 transition-colors',
            uploading && 'opacity-50 cursor-not-allowed'
          )}>
            <Upload size={13} />
            <span className="text-xs">{uploading ? '...' : 'Upload'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Preview */}
      {module.image_url && (
        <div className={cn(
          'bg-gray-100 overflow-hidden',
          module.image_format === 'round' ? 'rounded-full' : 'rounded-xl',
          module.image_format === 'banner' ? 'h-20' : 'h-32',
        )}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={module.image_url}
            alt={module.image_alt ?? 'Preview'}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <Input
        label="Texte alternatif (alt)"
        placeholder="Description de l'image..."
        value={module.image_alt ?? ''}
        onChange={(e) => onChange({ image_alt: e.target.value })}
      />

      {/* Alignment */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Alignement</label>
        <div className="flex gap-2">
          {ALIGNMENT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange({ image_alignment: opt.value as Module['image_alignment'] })}
              title={opt.label}
              className={cn(
                'flex-1 flex items-center justify-center p-2.5 rounded-xl border-2 transition-all',
                module.image_alignment === opt.value
                  ? 'border-indigo-400 bg-indigo-50 text-indigo-600'
                  : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200'
              )}
            >
              <opt.icon size={16} />
            </button>
          ))}
        </div>
      </div>

      {/* Format */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Format</label>
        <div className="flex gap-2">
          {FORMAT_OPTIONS.map((fmt) => (
            <button
              key={fmt.value}
              onClick={() => onChange({ image_format: fmt.value as Module['image_format'] })}
              className={cn(
                'flex-1 py-1.5 rounded-xl border-2 text-xs font-medium transition-all',
                module.image_format === fmt.value
                  ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                  : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200'
              )}
            >
              {fmt.label}
            </button>
          ))}
        </div>
      </div>

      <Input
        label="Lien (optionnel)"
        placeholder="https://..."
        type="url"
        value={module.image_link ?? ''}
        onChange={(e) => onChange({ image_link: e.target.value })}
      />

      <Input
        label="Légende (optionnel)"
        placeholder="Description sous l'image"
        value={module.image_text ?? ''}
        onChange={(e) => onChange({ image_text: e.target.value })}
      />
    </div>
  )
}
