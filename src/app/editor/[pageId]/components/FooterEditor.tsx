'use client'

import type { FooterCta } from '@/types'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Plus, Trash2, Mail, Phone, LifeBuoy, ExternalLink } from 'lucide-react'
import { nanoid } from 'nanoid'

const CTA_PRESETS = [
  {
    type: 'email',
    label: 'Email',
    icon: Mail,
    defaultLabel: 'Envoyez-nous un email',
    defaultUrl: 'mailto:contact@exemple.com',
    color: 'text-blue-600 bg-blue-50',
  },
  {
    type: 'contact',
    label: 'Contact',
    icon: Phone,
    defaultLabel: 'Contactez-nous',
    defaultUrl: 'tel:+33600000000',
    color: 'text-emerald-600 bg-emerald-50',
  },
  {
    type: 'support',
    label: 'Support',
    icon: LifeBuoy,
    defaultLabel: 'Centre d\'aide',
    defaultUrl: 'https://support.exemple.com',
    color: 'text-violet-600 bg-violet-50',
  },
  {
    type: 'external',
    label: 'Lien externe',
    icon: ExternalLink,
    defaultLabel: 'En savoir plus',
    defaultUrl: 'https://',
    color: 'text-gray-600 bg-gray-100',
  },
]

interface LocalFooterCta extends Partial<FooterCta> {
  _localId: string
}

interface FooterEditorProps {
  ctas: Partial<FooterCta>[]
  onChange: (ctas: Partial<FooterCta>[]) => void
}

export function FooterEditor({ ctas, onChange }: FooterEditorProps) {
  const localCtas: LocalFooterCta[] = ctas.map((c, i) => ({
    ...c,
    _localId: (c as LocalFooterCta)._localId ?? `${i}-${nanoid(4)}`,
  }))

  function addCta(preset: (typeof CTA_PRESETS)[0]) {
    const newCta: LocalFooterCta = {
      _localId: nanoid(),
      label: preset.defaultLabel,
      url: preset.defaultUrl,
    }
    onChange([...localCtas, newCta])
  }

  function updateCta(localId: string, field: 'label' | 'url', value: string) {
    onChange(
      localCtas.map((c) =>
        c._localId === localId ? { ...c, [field]: value } : c
      )
    )
  }

  function removeCta(localId: string) {
    onChange(localCtas.filter((c) => c._localId !== localId))
  }

  return (
    <div className="space-y-4 px-4 py-4">
      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
          Pied de page
        </h3>
        <p className="text-xs text-gray-400">Ajoutez des liens d&apos;action dans le footer.</p>
      </div>

      {/* Preview */}
      <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 text-center">
        <p className="text-sm font-medium text-gray-700 mb-2">Une question ?</p>
        {localCtas.length === 0 ? (
          <p className="text-xs text-gray-400">Aucun lien ajouté</p>
        ) : (
          <div className="flex flex-wrap gap-2 justify-center">
            {localCtas.map((cta) => (
              <span
                key={cta._localId}
                className="inline-flex items-center rounded-full border border-gray-200 bg-white px-3 py-1 text-xs text-gray-600 shadow-sm"
              >
                {cta.label || '...'}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Existing CTAs */}
      {localCtas.length > 0 && (
        <div className="space-y-3">
          {localCtas.map((cta) => (
            <div key={cta._localId} className="rounded-xl border border-gray-200 bg-white p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-600">Lien de footer</span>
                <button
                  onClick={() => removeCta(cta._localId)}
                  className="p-1 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <Input
                placeholder="Libellé"
                value={cta.label ?? ''}
                onChange={(e) => updateCta(cta._localId, 'label', e.target.value)}
              />
              <Input
                placeholder="URL (https://...)"
                type="url"
                value={cta.url ?? ''}
                onChange={(e) => updateCta(cta._localId, 'url', e.target.value)}
              />
            </div>
          ))}
        </div>
      )}

      {/* Add CTA buttons */}
      <div>
        <p className="text-xs text-gray-500 mb-2 font-medium">Ajouter un lien :</p>
        <div className="grid grid-cols-2 gap-2">
          {CTA_PRESETS.map((preset) => (
            <button
              key={preset.type}
              onClick={() => addCta(preset)}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-medium text-gray-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 transition-all"
            >
              <span className={`p-1 rounded-lg ${preset.color}`}>
                <preset.icon size={12} />
              </span>
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
