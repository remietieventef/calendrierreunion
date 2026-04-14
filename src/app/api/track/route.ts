import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { pageId, moduleId } = body

    if (!pageId) {
      return NextResponse.json({ error: 'pageId requis' }, { status: 400 })
    }

    const supabase = await createClient()

    const { error } = await supabase.from('click_stats').insert({
      page_id: pageId,
      module_id: moduleId ?? null,
      ip_address: request.headers.get('x-forwarded-for') ?? request.headers.get('x-real-ip') ?? null,
    })

    if (error) {
      console.error('Track error:', error)
      // Don't fail the request for tracking errors
    }

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (error) {
    console.error('Track route error:', error)
    return NextResponse.json({ ok: true }, { status: 200 }) // Always return 200 to client
  }
}
