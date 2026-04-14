'use server'

import { createClient } from '@/lib/supabase/server'
import { nanoid } from 'nanoid'
import { revalidatePath } from 'next/cache'

function generateSlug(title: string): string {
  const base = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  return `${base}-${nanoid(6)}`
}

export async function createPage(title: string): Promise<{ pageId?: string; error?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) return { error: 'Non authentifié' }

  const slug = generateSlug(title)

  const { data, error } = await supabase
    .from('pages')
    .insert({
      user_id: user.id,
      title,
      slug,
      is_published: false,
      bg_color: '#ffffff',
      text_color: '#111827',
      font_family: 'Inter',
    })
    .select('id')
    .single()

  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  return { pageId: data.id }
}

export async function deletePage(pageId: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) return { error: 'Non authentifié' }

  const { error } = await supabase
    .from('pages')
    .delete()
    .eq('id', pageId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  return {}
}

export async function duplicatePage(pageId: string): Promise<{ pageId?: string; error?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) return { error: 'Non authentifié' }

  // Fetch original page with all relations
  const { data: page, error: pageError } = await supabase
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
    .eq('user_id', user.id)
    .single()

  if (pageError || !page) return { error: 'Page introuvable' }

  // Create new page
  const newSlug = generateSlug(page.title + ' copie')
  const { data: newPage, error: newPageError } = await supabase
    .from('pages')
    .insert({
      user_id: user.id,
      title: page.title + ' (copie)',
      slug: newSlug,
      is_published: false,
      logo_url: page.logo_url,
      header_image_url: page.header_image_url,
      bg_color: page.bg_color,
      text_color: page.text_color,
      font_family: page.font_family,
      seo_title: page.seo_title,
      seo_description: page.seo_description,
    })
    .select('id')
    .single()

  if (newPageError || !newPage) return { error: newPageError?.message }

  const newPageId = newPage.id

  // Duplicate sections + modules
  const sections = page.sections ?? []
  for (const section of sections) {
    const { data: newSection, error: sectionError } = await supabase
      .from('sections')
      .insert({
        page_id: newPageId,
        title: section.title,
        order_index: section.order_index,
      })
      .select('id')
      .single()

    if (sectionError || !newSection) continue

    const modules = section.modules ?? []
    for (const mod of modules) {
      await supabase.from('modules').insert({
        section_id: newSection.id,
        type: mod.type,
        order_index: mod.order_index,
        status: mod.status,
        scheduled_start: mod.scheduled_start,
        scheduled_end: mod.scheduled_end,
        cta_title: mod.cta_title,
        cta_description: mod.cta_description,
        cta_icon_url: mod.cta_icon_url,
        cta_link: mod.cta_link,
        cta_style: mod.cta_style,
        image_url: mod.image_url,
        image_alt: mod.image_alt,
        image_alignment: mod.image_alignment,
        image_format: mod.image_format,
        image_link: mod.image_link,
        image_text: mod.image_text,
      })
    }
  }

  // Duplicate social links
  const socialLinks = page.social_links ?? []
  if (socialLinks.length > 0) {
    await supabase.from('social_links').insert(
      socialLinks.map((sl: Record<string, unknown>) => ({
        page_id: newPageId,
        platform: sl.platform,
        url: sl.url,
        enabled: sl.enabled,
      }))
    )
  }

  // Duplicate footer CTAs
  const footerCtas = page.footer_ctas ?? []
  if (footerCtas.length > 0) {
    await supabase.from('footer_ctas').insert(
      footerCtas.map((cta: Record<string, unknown>) => ({
        page_id: newPageId,
        label: cta.label,
        url: cta.url,
        order_index: cta.order_index,
      }))
    )
  }

  revalidatePath('/dashboard')
  return { pageId: newPageId }
}

export async function updatePagePublished(
  pageId: string,
  published: boolean
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) return { error: 'Non authentifié' }

  const { error } = await supabase
    .from('pages')
    .update({ is_published: published })
    .eq('id', pageId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  return {}
}
