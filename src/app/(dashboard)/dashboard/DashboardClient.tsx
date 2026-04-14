'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { Page } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { CreatePageModal } from '@/components/CreatePageModal'
import { deletePage, duplicatePage, updatePagePublished } from './actions'
import {
  Plus,
  Eye,
  Edit3,
  Copy,
  Trash2,
  ExternalLink,
  FileText,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react'
import toast from 'react-hot-toast'

interface DashboardClientProps {
  pages: Page[]
}

export function DashboardClient({ pages: initialPages }: DashboardClientProps) {
  const router = useRouter()
  const [pages, setPages] = useState<Page[]>(initialPages)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null)

  async function handleDelete(pageId: string, title: string) {
    if (!confirm(`Supprimer "${title}" ? Cette action est irréversible.`)) return
    setDeletingId(pageId)
    try {
      const result = await deletePage(pageId)
      if (result.error) {
        toast.error(result.error)
        return
      }
      setPages((prev) => prev.filter((p) => p.id !== pageId))
      toast.success('Page supprimée')
    } catch {
      toast.error('Erreur lors de la suppression')
    } finally {
      setDeletingId(null)
    }
  }

  async function handleDuplicate(pageId: string) {
    setDuplicatingId(pageId)
    try {
      const result = await duplicatePage(pageId)
      if (result.error) {
        toast.error(result.error)
        return
      }
      toast.success('Page dupliquée !')
      router.push(`/editor/${result.pageId}`)
    } catch {
      toast.error('Erreur lors de la duplication')
    } finally {
      setDuplicatingId(null)
    }
  }

  async function handleTogglePublish(page: Page) {
    const newPublished = !page.is_published
    setPages((prev) =>
      prev.map((p) => (p.id === page.id ? { ...p, is_published: newPublished } : p))
    )
    try {
      const result = await updatePagePublished(page.id, newPublished)
      if (result.error) {
        toast.error(result.error)
        setPages((prev) =>
          prev.map((p) => (p.id === page.id ? { ...p, is_published: page.is_published } : p))
        )
        return
      }
      toast.success(newPublished ? 'Page publiée' : 'Page dépubliée')
    } catch {
      toast.error('Erreur')
      setPages((prev) =>
        prev.map((p) => (p.id === page.id ? { ...p, is_published: page.is_published } : p))
      )
    }
  }

  function formatDate(dateStr: string) {
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(dateStr))
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mes pages</h1>
          <p className="text-gray-500 mt-1 text-sm">
            {pages.length} page{pages.length !== 1 ? 's' : ''} créée{pages.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button
          onClick={() => setCreateModalOpen(true)}
          size="md"
          className="shrink-0"
        >
          <Plus size={16} />
          Créer une page
        </Button>
      </div>

      {/* Empty state */}
      {pages.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 px-6">
          <div className="h-24 w-24 rounded-3xl bg-gradient-to-br from-indigo-50 to-violet-50 flex items-center justify-center mb-6 shadow-inner">
            <FileText size={36} className="text-indigo-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Aucune page pour l'instant
          </h2>
          <p className="text-gray-500 text-center max-w-sm mb-8">
            Créez votre première page partageable en quelques clics. Aucune compétence technique requise.
          </p>
          <Button onClick={() => setCreateModalOpen(true)} size="lg">
            <Plus size={18} />
            Créer ma première page
          </Button>
        </div>
      ) : (
        /* Pages grid */
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {pages.map((page) => (
            <div
              key={page.id}
              className="group relative bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-indigo-100 transition-all duration-300 overflow-hidden"
            >
              {/* Color strip */}
              <div
                className="h-2 w-full"
                style={{
                  background: page.bg_color
                    ? `linear-gradient(90deg, ${page.bg_color}, ${page.text_color ?? '#6366f1'}20)`
                    : 'linear-gradient(90deg, #6366f1, #7c3aed)',
                }}
              />

              <div className="p-5">
                {/* Title + badge */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate text-base">
                      {page.title}
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5 font-mono truncate">
                      /{page.slug}
                    </p>
                  </div>
                  <Badge variant={page.is_published ? 'published' : 'draft'} />
                </div>

                {/* Date */}
                <p className="text-xs text-gray-400 mb-4">
                  Créée le {formatDate(page.created_at)}
                </p>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Link href={`/editor/${page.id}`}>
                    <Button variant="secondary" size="sm">
                      <Edit3 size={13} />
                      Éditer
                    </Button>
                  </Link>

                  {page.is_published && (
                    <Link href={`/p/${page.slug}`} target="_blank">
                      <Button variant="outline" size="sm">
                        <Eye size={13} />
                        Voir
                      </Button>
                    </Link>
                  )}

                  <button
                    onClick={() => handleTogglePublish(page)}
                    title={page.is_published ? 'Dépublier' : 'Publier'}
                    className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors"
                  >
                    {page.is_published ? (
                      <ToggleRight size={18} className="text-indigo-600" />
                    ) : (
                      <ToggleLeft size={18} />
                    )}
                  </button>

                  <button
                    onClick={() => handleDuplicate(page.id)}
                    disabled={duplicatingId === page.id}
                    title="Dupliquer"
                    className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors disabled:opacity-50"
                  >
                    <Copy size={16} />
                  </button>

                  <button
                    onClick={() => handleDelete(page.id, page.title)}
                    disabled={deletingId === page.id}
                    title="Supprimer"
                    className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                  </button>

                  {page.is_published && (
                    <Link
                      href={`/p/${page.slug}`}
                      target="_blank"
                      className="ml-auto p-1.5 rounded-lg text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors"
                      title="Ouvrir dans un nouvel onglet"
                    >
                      <ExternalLink size={16} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreatePageModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
    </div>
  )
}
