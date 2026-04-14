'use client'

import { useState } from 'react'
import {
  useSortable,
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Section, Module } from '@/types'
import { CTAModuleEditor } from './CTAModuleEditor'
import { ImageModuleEditor } from './ImageModuleEditor'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import {
  GripVertical,
  Trash2,
  ChevronDown,
  ChevronUp,
  Plus,
  MousePointerClick,
  Image as ImageIcon,
} from 'lucide-react'

interface SortableSectionProps {
  section: Section & { modules: Module[] }
  onUpdate: (sectionId: string, data: Partial<Section>) => void
  onDelete: (sectionId: string) => void
  onAddModule: (sectionId: string, type: 'cta' | 'image') => void
  onUpdateModule: (moduleId: string, data: Partial<Module>) => void
  onDeleteModule: (moduleId: string) => void
}

function SortableModuleWrapper({
  module,
  onUpdate,
  onDelete,
}: {
  module: Module
  onUpdate: (data: Partial<Module>) => void
  onDelete: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: module.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      {/* Drag handle for module */}
      <div
        {...attributes}
        {...listeners}
        className="absolute -left-5 top-4 cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 transition-colors opacity-0 group-hover:opacity-100"
      >
        <GripVertical size={14} />
      </div>

      {module.type === 'cta' ? (
        <CTAModuleEditor module={module} onChange={onUpdate} onDelete={onDelete} />
      ) : (
        <ImageModuleEditor module={module} onChange={onUpdate} onDelete={onDelete} />
      )}
    </div>
  )
}

export function SortableSection({
  section,
  onUpdate,
  onDelete,
  onAddModule,
  onUpdateModule,
  onDeleteModule,
}: SortableSectionProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [editingTitle, setEditingTitle] = useState(false)
  const [localTitle, setLocalTitle] = useState(section.title)
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  function handleTitleBlur() {
    setEditingTitle(false)
    if (localTitle.trim() && localTitle !== section.title) {
      onUpdate(section.id, { title: localTitle.trim() })
    }
  }

  function handleDelete() {
    if (!deleteConfirm) {
      setDeleteConfirm(true)
      setTimeout(() => setDeleteConfirm(false), 3000)
      return
    }
    onDelete(section.id)
  }

  const sortedModules = [...(section.modules ?? [])].sort(
    (a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)
  )

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'rounded-2xl border border-gray-200 bg-gray-50 overflow-hidden transition-shadow',
        isDragging && 'shadow-2xl ring-2 ring-indigo-300'
      )}
    >
      {/* Section header */}
      <div className="flex items-center gap-2 px-4 py-3 bg-white border-b border-gray-100">
        {/* Drag handle */}
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 transition-colors p-1"
        >
          <GripVertical size={16} />
        </div>

        {/* Title */}
        {editingTitle ? (
          <input
            type="text"
            value={localTitle}
            onChange={(e) => setLocalTitle(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
              if (e.key === 'Escape') {
                setLocalTitle(section.title)
                setEditingTitle(false)
              }
            }}
            autoFocus
            className="flex-1 rounded-lg border border-indigo-300 bg-indigo-50 px-2.5 py-1 text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        ) : (
          <button
            onClick={() => {
              setLocalTitle(section.title)
              setEditingTitle(true)
            }}
            className="flex-1 text-left text-sm font-semibold text-gray-800 hover:text-indigo-600 transition-colors truncate"
          >
            {section.title}
          </button>
        )}

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleDelete}
            className={cn(
              'p-1.5 rounded-lg transition-colors text-xs',
              deleteConfirm
                ? 'bg-red-100 text-red-600'
                : 'text-gray-400 hover:bg-red-50 hover:text-red-500'
            )}
            title="Supprimer la section"
          >
            <Trash2 size={13} />
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
        </div>
      </div>

      {/* Section content */}
      {!collapsed && (
        <div className="p-4 space-y-3">
          {/* Modules */}
          <SortableContext
            items={sortedModules.map((m) => m.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3 pl-5">
              {sortedModules.map((module) => (
                <SortableModuleWrapper
                  key={module.id}
                  module={module}
                  onUpdate={(data) => onUpdateModule(module.id, data)}
                  onDelete={() => onDeleteModule(module.id)}
                />
              ))}
            </div>
          </SortableContext>

          {/* Add module buttons */}
          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddModule(section.id, 'cta')}
              className="flex-1"
            >
              <MousePointerClick size={13} />
              Ajouter CTA
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddModule(section.id, 'image')}
              className="flex-1"
            >
              <ImageIcon size={13} />
              Ajouter image
            </Button>
          </div>
        </div>
      )}

      {collapsed && (
        <div className="px-4 py-2 text-xs text-gray-400">
          {sortedModules.length} module{sortedModules.length !== 1 ? 's' : ''} •{' '}
          <button
            onClick={() => setCollapsed(false)}
            className="text-indigo-500 hover:text-indigo-700 transition-colors"
          >
            Développer
          </button>
        </div>
      )}
    </div>
  )
}
