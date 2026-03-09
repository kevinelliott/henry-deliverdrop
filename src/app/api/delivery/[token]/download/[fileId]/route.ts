import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string; fileId: string }> }
) {
  const { token, fileId } = await params
  const supabase = createAdminClient()

  // Verify delivery is paid and token is valid
  const { data: delivery } = await supabase
    .from('deliveries')
    .select('id, status')
    .eq('token', token)
    .single()

  if (!delivery || delivery.status !== 'paid') {
    return NextResponse.json({ error: 'Files are locked — payment required' }, { status: 403 })
  }

  // Get the file
  const { data: file } = await supabase
    .from('delivery_files')
    .select('storage_path, file_name')
    .eq('id', fileId)
    .eq('delivery_id', delivery.id)
    .single()

  if (!file) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 })
  }

  // Generate a signed URL (valid for 60 seconds — one-time download)
  const { data: signed, error } = await supabase.storage
    .from('deliverables')
    .createSignedUrl(file.storage_path, 60, {
      download: file.file_name,
    })

  if (error || !signed) {
    return NextResponse.json({ error: 'Could not generate download link' }, { status: 500 })
  }

  return NextResponse.json({ url: signed.signedUrl })
}
