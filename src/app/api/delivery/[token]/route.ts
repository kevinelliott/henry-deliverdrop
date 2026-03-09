import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  const supabase = createAdminClient()

  const { data: delivery, error } = await supabase
    .from('deliveries')
    .select('id, token, project_name, client_name, invoice_amount, status, notes, created_at, expires_at, paid_at')
    .eq('token', token)
    .single()

  if (error || !delivery) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Check expiry
  if (delivery.expires_at && new Date(delivery.expires_at) < new Date() && delivery.status !== 'paid') {
    await supabase.from('deliveries').update({ status: 'expired' }).eq('id', delivery.id)
    delivery.status = 'expired'
  }

  // Get files
  const { data: files } = await supabase
    .from('delivery_files')
    .select('id, file_name, file_size, file_type')
    .eq('delivery_id', delivery.id)
    .order('created_at')

  return NextResponse.json({ ...delivery, files: files || [] })
}
