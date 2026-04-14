'use server'

import { createClient } from '@/lib/supabase/server'
import type { Page, Section, Module, SocialLink, FooterCta } from '@/types'
import { revalidatePath } from 'next/cache'

async function getAuthUser() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) throw new Error('Non authentifié')
  return { supabase, user }
}

export async function updatePageSettings(
  pageId: string,
  settings: Partial<Page>
): Promise<{ error?: string }> {
  try {
    const { supabase, user } = await getAuthUser()

    const allowedFields: (keyof Page)[] = [
      'title',
      'description',
      'logo_url',
      'header_image_url',
      'bg_color',
      'text_color',
      'font_family',
      'seo_title',
      'seo_description',
    ]

    const sanitized: Partial<Page> = {}
    for (const key of allowedFields) {
      if (key in settings) {
        ;(sanitized as Record<string, unknown>)[key] = (settings as Record<string, unknown>)[key]
      }
    }

    const { error } = await supabase
      .from('pages')
      .update(sanitized)
      .eq('id', pageId)
      .eq('user_id', user.id)

    if (error) return { error: error.message }
    revalidatePath(`/editor/${pageId}`)
    return {}
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : 'Erreur inconnue' }
  }
}

export async function updatePagePublished(
  pageId: string,
  published: boolean
): Promise<{ error?: string }> {
  try {
    const { supabase, user } = await getAuthUser()
    const { error } = await supabase
      .from('pages')
      .update({ is_published: published })
      .eq('id', pageId)
      .eq('user_id', user.id)
    if (error) return { error: error.message }
    revalidatePath(`/editor/${pageId}`)
    return {}
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : 'Erreur inconnue' }
  }
}

export async function addSection(pageId: string): Promise<{ section?: Section; error?: string }> {
  try {
    const { supabase, user } = await getAuthUser()

    // Verify ownership
    const { data: page } = await supabase
      .from('pages')
      .select('id')
      .eq('id', pageId)
      .eq('user_id', user.id)
      .single()
    if (!page) return { error: 'Page introuvable' }

    // Get next order index
    const { count } = await supabase
      .from('sections')
      .select('*', { count: 'exact', head: true })
      .eq('page_id', pageId)

    const { data, error } = await supabase
      .from('sections')
      .insert({ page_id: pageId, title: 'Nouvelle section', order_index: (count ?? 0) })
      .select()
      .single()

    if (error) return { error: error.message }
    return { section: data as Section }
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : 'Erreur inconnue' }
  }
}

export async function updateSection(
  sectionId: string,
  data: Partial<Section>
): Promise<{ error?: string }> {
  try {
    const { supabase } = await getAuthUser()
    const { error } = await supabase
      .from('sections')
      .update({ title: data.title })
      .eq('id', sectionId)
    if (error) return { error: error.message }
    return {}
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : 'Erreur inconnue' }
  }
}

export async function deleteSection(sectionId: string): Promise<{ error?: string }> {
  try {
    const { supabase } = await getAuthUser()
    const { error } = await supabase.from('sections').delete().eq('id', sectionId)
    if (error) return { error: error.message }
    return {}
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : 'Erreur inconnue' }
  }
}

export async function reorderSections(
  pageId: string,
  orderedIds: string[]
): Promise<{ error?: string }> {
  try {
    const { supabase } = await getAuthUser()
    const updates = orderedIds.map((id, index) =>
      supabase.from('sections').update({ order_index: index }).eq('id', id).eq('page_id', pageId)
    )
    await Promise.all(updates)
    return {}
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : 'Erreur inconnue' }
  }
}

export async function addModule(
  sectionId: string,
  type: 'cta' | 'image'
): Promise<{ module?: Module; error?: string }> {
  try {
    const { supabase } = await getAuthUser()

    const { count } = await supabase
      .from('modules')
      .select('*', { count: 'exact', head: true })
      .eq('section_id', sectionId)

    const defaults =
      type === 'cta'
        ? {
            section_id: sectionId,
            type: 'cta',
            cta_title: 'Nouveau CTA',
            cta_description: '',
            cta_style: 'button',
            status: 'active',
            order_index: count ?? 0,
          }
        : {
            section_id: sectionId,
            type: 'image',
            image_alignment: 'center',
            image_format: 'banner',
            order_index: count ?? 0,
          }

    const { data, error } = await supabase.from('modules').insert(defaults).select().single()
    if (error) return { error: error.message }
    return { module: data as Module }
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : 'Erreur inconnue' }
  }
}

export async function updateModule(
  moduleId: string,
  data: Partial<Module>
): Promise<{ error?: string }> {
  try {
    const { supabase } = await getAuthUser()
    const {
      id: _id,
      section_id: _section_id,
      created_at: _created_at,
      ...updateData
    } = data as Record<string, unknown>
    const { error } = await supabase.from('modules').update(updateData).eq('id', moduleId)
    if (error) return { error: error.message }
    return {}
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : 'Erreur inconnue' }
  }
}

export async function deleteModule(moduleId: string): Promise<{ error?: string }> {
  try {
    const { supabase } = await getAuthUser()
    const { error } = await supabase.from('modules').delete().eq('id', moduleId)
    if (error) return { error: error.message }
    return {}
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : 'Erreur inconnue' }
  }
}

export async function reorderModules(
  sectionId: string,
  orderedIds: string[]
): Promise<{ error?: string }> {
  try {
    const { supabase } = await getAuthUser()
    const updates = orderedIds.map((id, index) =>
      supabase
        .from('modules')
        .update({ order_index: index })
        .eq('id', id)
        .eq('section_id', sectionId)
    )
    await Promise.all(updates)
    return {}
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : 'Erreur inconnue' }
  }
}

export async function saveSocialLinks(
  pageId: string,
  links: Partial<SocialLink>[]
): Promise<{ error?: string }> {
  try {
    const { supabase, user } = await getAuthUser()

    // Verify ownership
    const { data: page } = await supabase
      .from('pages')
      .select('id')
      .eq('id', pageId)
      .eq('user_id', user.id)
      .single()
    if (!page) return { error: 'Page introuvable' }

    // Delete existing
    await supabase.from('social_links').delete().eq('page_id', pageId)

    if (links.length > 0) {
      const { error } = await supabase.from('social_links').insert(
        links.filter(l => l.platform && l.url).map((l, i) => ({
          page_id: pageId,
          platform: l.platform,
          url: l.url,
          order_index: i,
        }))
      )
      if (error) return { error: error.message }
    }

    return {}
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : 'Erreur inconnue' }
  }
}

export async function saveFooterCtas(
  pageId: string,
  ctas: Partial<FooterCta>[]
): Promise<{ error?: string }> {
  try {
    const { supabase, user } = await getAuthUser()

    const { data: page } = await supabase
      .from('pages')
      .select('id')
      .eq('id', pageId)
      .eq('user_id', user.id)
      .single()
    if (!page) return { error: 'Page introuvable' }

    await supabase.from('footer_ctas').delete().eq('page_id', pageId)

    if (ctas.length > 0) {
      const { error } = await supabase.from('footer_ctas').insert(
        ctas.map((c, i) => ({
          page_id: pageId,
          label: c.label,
          url: c.url,
          order_index: i,
        }))
      )
      if (error) return { error: error.message }
    }

    return {}
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : 'Erreur inconnue' }
  }
}
