import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  const body = await request.json()
  const supabase = createAdminClient()

  // Look up delivery
  const { data: delivery } = await supabase
    .from('deliveries')
    .select('id')
    .eq('token', token)
    .single()

  if (!delivery) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Get IP and user agent
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || request.headers.get('x-real-ip') || null
  const userAgent = request.headers.get('user-agent') || null

  await supabase.from('delivery_events').insert({
    delivery_id: delivery.id,
    event_type: body.event_type,
    file_id: body.file_id || null,
    ip_address: ip,
    user_agent: userAgent,
    metadata: body.metadata || null,
  })

  return NextResponse.json({ ok: true })
}
