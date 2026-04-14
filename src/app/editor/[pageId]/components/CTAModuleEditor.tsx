'use client'

import { useState } from 'react'
import type { Module } from '@/types'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { Trash2, ExternalLink, MousePointerClick, LayoutTemplate, Maximize } from 'lucide-react'

const STYLE_OPTIONS = [
  {
    value: 'button',
    label: 'Bouton',
    icon: MousePointerClick,
  },
  {
    value: 'card',
    label: 'Carte',
    icon: LayoutTemplate,
  },
  {
    value: 'full_width',
    label: 'Plein largeur',
    icon: Maximize,
  },
]

const STATUS_OPTIONS = [
  { value: 'active', label: 'Actif', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  { value: 'draft', label: 'Brouillon', color: 'text-amber-600 bg-amber-50 border-amber-200' },
  { value: 'archived', label: 'Archivé', color: 'text-gray-600 bg-gray-50 border-gray-200' },
]

interface CTAModuleEditorProps {
  module: Module
  onChange: (data: Partial<Module>) => void
  onDelete: () => void
}

export function CTAModuleEditor({ module, onChange, onDelete }: CTAModuleEditorProps) {
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  function handleDelete() {
    if (!deleteConfirm) {
      setDeleteConfirm(true)
      setTimeout(() => setDeleteConfirm(false), 3000)
      return
    }
    onDelete()
  }

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-indigo-50 flex items-center justify-center">
            <MousePointerClick size={14} className="text-indigo-600" />
          </div>
          <span className="text-sm font-semibold text-gray-700">Bouton CTA</span>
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

      {/* Fields */}
      <Input
        label="Titre"
        placeholder="Ex: En savoir plus"
        value={module.cta_title ?? ''}
        onChange={(e) => onChange({ cta_title: e.target.value })}
      />

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700">Description</label>
        <textarea
          rows={2}
          placeholder="Description optionnelle..."
          value={module.cta_description ?? ''}
          onChange={(e) => onChange({ cta_description: e.target.value })}
          className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 shadow-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700">URL de l&apos;icône</label>
        <div className="flex gap-2">
          <input
            type="url"
            placeholder="https://..."
            value={module.cta_icon_url ?? ''}
            onChange={(e) => onChange({ cta_icon_url: e.target.value })}
            className="flex-1 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400"
          />
          {module.cta_icon_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={module.cta_icon_url}
              alt="icon"
              className="h-10 w-10 rounded-lg object-cover border border-gray-200"
            />
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700">Lien de redirection</label>
        <div className="relative">
          <ExternalLink size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="url"
            placeholder="https://..."
            value={module.cta_link ?? ''}
            onChange={(e) => onChange({ cta_link: e.target.value })}
            className="w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3.5 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400"
          />
        </div>
      </div>

      {/* Style selector */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Style</label>
        <div className="grid grid-cols-3 gap-2">
          {STYLE_OPTIONS.map((style) => (
            <button
              key={style.value}
              onClick={() => onChange({ cta_style: style.value as Module['cta_style'] })}
              className={cn(
                'flex flex-col items-center gap-1.5 p-2.5 rounded-xl border-2 text-xs font-medium transition-all',
                module.cta_style === style.value
                  ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                  : 'border-gray-100 bg-gray-50 text-gray-600 hover:border-gray-200'
              )}
            >
              <style.icon size={14} />
              {style.label}
            </button>
          ))}
        </div>
      </div>

      {/* Status selector */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Statut</label>
        <div className="flex gap-2">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s.value}
              onClick={() => onChange({ status: s.value as Module['status'] })}
              className={cn(
                'flex-1 py-1.5 rounded-xl border text-xs font-medium transition-all',
                module.status === s.value ? s.color : 'border-gray-200 text-gray-500 hover:border-gray-300'
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scheduling */}
      <div>
        <label className="text-sm font-medium text-gray-700 block mb-2">
          Planification (optionnel)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-gray-500">Date de début</span>
            <input
              type="datetime-local"
              value={module.scheduled_start ? module.scheduled_start.slice(0, 16) : ''}
              onChange={(e) =>
                onChange({ scheduled_start: e.target.value ? new Date(e.target.value).toISOString() : null })
              }
              className="rounded-xl border border-gray-200 bg-white px-2.5 py-2 text-xs shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-gray-500">Date de fin</span>
            <input
              type="datetime-local"
              value={module.scheduled_end ? module.scheduled_end.slice(0, 16) : ''}
              onChange={(e) =>
                onChange({ scheduled_end: e.target.value ? new Date(e.target.value).toISOString() : null })
              }
              className="rounded-xl border border-gray-200 bg-white px-2.5 py-2 text-xs shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
