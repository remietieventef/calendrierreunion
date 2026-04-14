'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Page, Section, Module, SocialLink, FooterCta, PageWithRelations } from '@/types'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { EditorTopBar } from './components/EditorTopBar'
import { PageSettingsPanel } from './components/PageSettingsPanel'
import { SortableSection } from './components/SortableSection'
import { SocialLinksEditor } from './components/SocialLinksEditor'
import { FooterEditor } from './components/FooterEditor'
import { Button } from '@/components/ui/Button'
import {
  updatePageSettings,
  updatePagePublished,
  addSection,
  updateSection,
  deleteSection,
  reorderSections,
  addModule,
  updateModule,
  deleteModule,
  reorderModules,
  saveSocialLinks,
  saveFooterCtas,
} from './actions'
import {
  Settings,
  Layers,
  Plus,
  Share2,
  Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'
import Image from 'next/image'

type SidebarTab = 'settings' | 'elements'

type SectionWithModules = Section & { modules: Module[] }

export default function EditorPage() {
  const params = useParams()
  const router = useRouter()
  const pageId = params.pageId as string

  const [page, setPage] = useState<PageWithRelations | null>(null)
  const [sections, setSections] = useState<SectionWithModules[]>([])
  const [socialLinks, setSocialLinks] = useState<Partial<SocialLink>[]>([])
  const [footerCtas, setFooterCtas] = useState<Partial<FooterCta>[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState<SidebarTab>('settings')

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  // Load page data
  useEffect(() => {
    async function loadPage() {
      setLoading(true)
      try {
        const supabase = createClient()
        const { data, error } = await supabase
          .from('pages')
          .select(`
            *,
            sections (
              *,
              modules (*)
            ),
            social_links (*),
            footer_ctas (*)
          `)
          .eq('id', pageId)
          .single()

        if (error || !data) {
          toast.error('Page introuvable')
          router.push('/dashboard')
          return
        }

        setPage(data as PageWithRelations)

        const sortedSections: SectionWithModules[] = ((data.sections ?? []) as SectionWithModules[])
          .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
          .map((s) => ({
            ...s,
            modules: [...(s.modules ?? [])].sort(
              (a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)
            ),
          }))

        setSections(sortedSections)
        setSocialLinks(data.social_links ?? [])
        setFooterCtas(data.footer_ctas ?? [])
      } catch {
        toast.error('Erreur lors du chargement')
      } finally {
        setLoading(false)
      }
    }

    loadPage()
  }, [pageId, router])

  // Debounced save
  const debouncedSave = useCallback(
    (fn: () => Promise<void>) => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(async () => {
        setSaving(true)
        try {
          await fn()
        } finally {
          setSaving(false)
        }
      }, 2000)
    },
    []
  )

  function handlePageSettingsChange(settings: Partial<Page>) {
    if (!page) return
    setPage((prev) => prev ? { ...prev, ...settings } : prev)
    debouncedSave(async () => {
      const result = await updatePageSettings(pageId, settings)
      if (result.error) toast.error(result.error)
    })
  }

  function handleTitleChange(title: string) {
    if (!page) return
    setPage((prev) => prev ? { ...prev, title } : prev)
    debouncedSave(async () => {
      const result = await updatePageSettings(pageId, { title })
      if (result.error) toast.error(result.error)
    })
  }

  async function handlePublishToggle() {
    if (!page) return
    const newPublished = !page.is_published
    setPage((prev) => prev ? { ...prev, is_published: newPublished } : prev)
    const result = await updatePagePublished(pageId, newPublished)
    if (result.error) {
      toast.error(result.error)
      setPage((prev) => prev ? { ...prev, is_published: !newPublished } : prev)
    } else {
      toast.success(newPublished ? 'Page publiée !' : 'Page dépubliée')
    }
  }

  async function handleManualSave() {
    if (!page) return
    if (saveTimer.current) clearTimeout(saveTimer.current)
    setSaving(true)
    try {
      await updatePageSettings(pageId, page)
      await saveSocialLinks(pageId, socialLinks)
      await saveFooterCtas(pageId, footerCtas)
      toast.success('Sauvegardé !')
    } catch {
      toast.error('Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  // Section operations
  async function handleAddSection() {
    const result = await addSection(pageId)
    if (result.error) {
      toast.error(result.error)
      return
    }
    if (result.section) {
      setSections((prev) => [...prev, { ...(result.section as SectionWithModules), modules: [] }])
    }
  }

  function handleUpdateSection(sectionId: string, data: Partial<Section>) {
    setSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, ...data } : s))
    )
    debouncedSave(async () => {
      await updateSection(sectionId, data)
    })
  }

  async function handleDeleteSection(sectionId: string) {
    setSections((prev) => prev.filter((s) => s.id !== sectionId))
    await deleteSection(sectionId)
  }

  // Module operations
  async function handleAddModule(sectionId: string, type: 'cta' | 'image') {
    const result = await addModule(sectionId, type)
    if (result.error) {
      toast.error(result.error)
      return
    }
    if (result.module) {
      setSections((prev) =>
        prev.map((s) =>
          s.id === sectionId
            ? { ...s, modules: [...s.modules, result.module as Module] }
            : s
        )
      )
    }
  }

  function handleUpdateModule(moduleId: string, data: Partial<Module>) {
    setSections((prev) =>
      prev.map((s) => ({
        ...s,
        modules: s.modules.map((m) => (m.id === moduleId ? { ...m, ...data } : m)),
      }))
    )
    debouncedSave(async () => {
      await updateModule(moduleId, data)
    })
  }

  async function handleDeleteModule(moduleId: string) {
    setSections((prev) =>
      prev.map((s) => ({
        ...s,
        modules: s.modules.filter((m) => m.id !== moduleId),
      }))
    )
    await deleteModule(moduleId)
  }

  // Drag and drop
  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    // Check if dragging sections or modules
    const isSectionDrag = sections.some((s) => s.id === active.id)

    if (isSectionDrag) {
      const oldIndex = sections.findIndex((s) => s.id === active.id)
      const newIndex = sections.findIndex((s) => s.id === over.id)
      const reordered = arrayMove(sections, oldIndex, newIndex)
      setSections(reordered)
      reorderSections(pageId, reordered.map((s) => s.id))
    } else {
      // Module drag within same section
      for (const section of sections) {
        const moduleIds = section.modules.map((m) => m.id)
        if (moduleIds.includes(active.id as string) && moduleIds.includes(over.id as string)) {
          const oldIndex = moduleIds.indexOf(active.id as string)
          const newIndex = moduleIds.indexOf(over.id as string)
          const reorderedModules = arrayMove(section.modules, oldIndex, newIndex)
          setSections((prev) =>
            prev.map((s) =>
              s.id === section.id ? { ...s, modules: reorderedModules } : s
            )
          )
          reorderModules(section.id, reorderedModules.map((m) => m.id))
          break
        }
      }
    }
  }

  // Social links
  function handleSocialLinksChange(links: Partial<SocialLink>[]) {
    setSocialLinks(links)
    debouncedSave(async () => {
      await saveSocialLinks(pageId, links)
    })
  }

  // Footer CTAs
  function handleFooterCtasChange(ctas: Partial<FooterCta>[]) {
    setFooterCtas(ctas)
    debouncedSave(async () => {
      await saveFooterCtas(pageId, ctas)
    })
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={32} className="text-indigo-600 animate-spin" />
          <p className="text-sm text-gray-500">Chargement de l'éditeur...</p>
        </div>
      </div>
    )
  }

  if (!page) return null

  const sortedSections = [...sections].sort(
    (a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)
  )

  return (
    <div className="flex flex-col h-screen bg-gray-100 overflow-hidden">
      {/* Top bar */}
      <EditorTopBar
        pageId={pageId}
        title={page.title}
        published={page.is_published}
        saving={saving}
        slug={page.slug}
        onTitleChange={handleTitleChange}
        onPublishToggle={handlePublishToggle}
        onSave={handleManualSave}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar */}
        <aside className="w-72 flex flex-col bg-white border-r border-gray-100 overflow-hidden shrink-0">
          {/* Tabs */}
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setActiveTab('settings')}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-3 text-xs font-semibold transition-all border-b-2',
                activeTab === 'settings'
                  ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              )}
            >
              <Settings size={13} />
              Paramètres
            </button>
            <button
              onClick={() => setActiveTab('elements')}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-3 text-xs font-semibold transition-all border-b-2',
                activeTab === 'elements'
                  ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              )}
            >
              <Layers size={13} />
              Éléments
            </button>
          </div>

          {/* Panel content */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'settings' ? (
              <PageSettingsPanel
                settings={page}
                onChange={handlePageSettingsChange}
              />
            ) : (
              <div className="space-y-0 divide-y divide-gray-100">
                {/* Add section */}
                <div className="p-4">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                    Sections
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAddSection}
                    className="w-full"
                  >
                    <Plus size={13} />
                    Ajouter une section
                  </Button>
                </div>

                {/* Social links */}
                <SocialLinksEditor
                  links={socialLinks}
                  onChange={handleSocialLinksChange}
                />

                {/* Footer */}
                <FooterEditor
                  ctas={footerCtas}
                  onChange={handleFooterCtasChange}
                />
              </div>
            )}
          </div>
        </aside>

        {/* Canvas */}
        <main
          className="flex-1 overflow-y-auto"
          style={{ fontFamily: page.font_family ?? 'Inter' }}
        >
          <div className="max-w-2xl mx-auto py-8 px-6 space-y-5">
            {/* Header preview */}
            <div
              className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm"
              style={{ backgroundColor: page.bg_color ?? '#ffffff' }}
            >
              {page.header_image_url ? (
                <div className="relative h-40">
                  <Image
                    src={page.header_image_url}
                    alt="Header"
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="h-32 bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center">
                  <p className="text-xs text-indigo-400">Image d'en-tête</p>
                </div>
              )}
              <div className="p-6 text-center">
                {page.logo_url ? (
                  <Image
                    src={page.logo_url}
                    alt="Logo"
                    width={80}
                    height={80}
                    className="h-16 w-16 object-contain mx-auto -mt-10 rounded-xl shadow-md bg-white border border-gray-100"
                  />
                ) : (
                  <div className="-mt-8 mx-auto h-14 w-14 rounded-xl bg-white border border-gray-200 shadow-md flex items-center justify-center">
                    <span className="text-xs text-gray-400">Logo</span>
                  </div>
                )}
                <h2
                  className="mt-4 text-xl font-bold"
                  style={{ color: page.text_color ?? '#111827' }}
                >
                  {page.title}
                </h2>
              </div>
            </div>

            {/* Sections */}
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={sortedSections.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-4">
                  {sortedSections.map((section) => (
                    <SortableSection
                      key={section.id}
                      section={section}
                      onUpdate={handleUpdateSection}
                      onDelete={handleDeleteSection}
                      onAddModule={handleAddModule}
                      onUpdateModule={handleUpdateModule}
                      onDeleteModule={handleDeleteModule}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {/* Empty state */}
            {sortedSections.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 rounded-2xl border-2 border-dashed border-gray-200 bg-white">
                <Layers size={32} className="text-gray-300 mb-3" />
                <p className="text-sm font-medium text-gray-500 mb-1">
                  Aucune section
                </p>
                <p className="text-xs text-gray-400 mb-4">
                  Ajoutez des sections depuis le panneau gauche
                </p>
                <Button variant="secondary" size="sm" onClick={handleAddSection}>
                  <Plus size={13} />
                  Ajouter une section
                </Button>
              </div>
            )}

            {/* Footer preview */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
              <p className="text-sm font-semibold text-gray-700 mb-3">
                Une question ?
              </p>
              {footerCtas.length > 0 ? (
                <div className="flex flex-wrap gap-2 justify-center">
                  {footerCtas.map((cta, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center rounded-full border border-gray-200 px-4 py-1.5 text-sm text-gray-600 hover:border-indigo-300 hover:text-indigo-600 transition-colors cursor-pointer"
                    >
                      {cta.label}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400">Footer — configurez dans le panneau Éléments</p>
              )}

              {/* QR code placeholder */}
              <div className="mt-6 flex flex-col items-center gap-2">
                <Share2 size={16} className="text-gray-300" />
                <p className="text-xs text-gray-300">QR Code apparaîtra ici</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
