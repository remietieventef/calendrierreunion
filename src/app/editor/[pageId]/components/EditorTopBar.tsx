'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { ArrowLeft, Eye, Save, Globe, EyeOff, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EditorTopBarProps {
  pageId: string
  title: string
  published: boolean
  saving: boolean
  slug: string
  onTitleChange: (title: string) => void
  onPublishToggle: () => void
  onSave: () => void
}

export function EditorTopBar({
  pageId,
  title,
  published,
  saving,
  slug,
  onTitleChange,
  onPublishToggle,
  onSave,
}: EditorTopBarProps) {
  const [editingTitle, setEditingTitle] = useState(false)
  const [localTitle, setLocalTitle] = useState(title)

  function handleTitleBlur() {
    setEditingTitle(false)
    if (localTitle.trim() && localTitle !== title) {
      onTitleChange(localTitle.trim())
    }
  }

  function handleTitleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      ;(e.target as HTMLInputElement).blur()
    }
    if (e.key === 'Escape') {
      setLocalTitle(title)
      setEditingTitle(false)
    }
  }

  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 bg-white border-b border-gray-100 shadow-sm z-20">
      {/* Left: Back + Title */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <Link href="/dashboard">
          <button className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors shrink-0">
            <ArrowLeft size={18} />
          </button>
        </Link>

        {editingTitle ? (
          <input
            type="text"
            value={localTitle}
            onChange={(e) => setLocalTitle(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={handleTitleKeyDown}
            autoFocus
            className="flex-1 min-w-0 max-w-xs rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        ) : (
          <button
            onClick={() => {
              setLocalTitle(title)
              setEditingTitle(true)
            }}
            className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-gray-900 hover:bg-gray-100 transition-colors truncate max-w-xs group"
          >
            <span className="truncate">{title}</span>
            <span className="text-gray-400 opacity-0 group-hover:opacity-100 text-xs transition-opacity">
              ✏
            </span>
          </button>
        )}

        {saving && (
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Loader2 size={12} className="animate-spin" />
            Sauvegarde...
          </div>
        )}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Preview */}
        <Link href={`/p/${slug}`} target="_blank">
          <Button variant="outline" size="sm">
            <Eye size={14} />
            <span className="hidden sm:inline">Aperçu</span>
          </Button>
        </Link>

        {/* Publish toggle */}
        <button
          onClick={onPublishToggle}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium transition-all border',
            published
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
              : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
          )}
        >
          {published ? <Globe size={14} /> : <EyeOff size={14} />}
          <span className="hidden sm:inline">{published ? 'Publié' : 'Brouillon'}</span>
        </button>

        {/* Save */}
        <Button onClick={onSave} loading={saving} size="sm">
          <Save size={14} />
          <span className="hidden sm:inline">Sauvegarder</span>
        </Button>
      </div>
    </div>
  )
}
