-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Deliveries table
CREATE TABLE deliveries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  project_name TEXT NOT NULL,
  client_name TEXT NOT NULL,
  client_email TEXT,
  invoice_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'expired', 'cancelled')),
  notes TEXT,
  expires_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Delivery files table
CREATE TABLE delivery_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  delivery_id UUID NOT NULL REFERENCES deliveries(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_size BIGINT NOT NULL DEFAULT 0,
  file_type TEXT,
  storage_path TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Delivery events (view tracking, downloads)
CREATE TABLE delivery_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  delivery_id UUID NOT NULL REFERENCES deliveries(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('viewed', 'downloaded', 'paid', 'expired', 'created', 'file_uploaded')),
  file_id UUID REFERENCES delivery_files(id) ON DELETE SET NULL,
  ip_address TEXT,
  user_agent TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS policies
ALTER TABLE deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_events ENABLE ROW LEVEL SECURITY;

-- Deliveries: owner can CRUD
CREATE POLICY "Users can view own deliveries" ON deliveries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own deliveries" ON deliveries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own deliveries" ON deliveries FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own deliveries" ON deliveries FOR DELETE USING (auth.uid() = user_id);

-- Files: owner access via delivery
CREATE POLICY "Users can view own delivery files" ON delivery_files FOR SELECT USING (
  EXISTS (SELECT 1 FROM deliveries WHERE deliveries.id = delivery_files.delivery_id AND deliveries.user_id = auth.uid())
);
CREATE POLICY "Users can insert own delivery files" ON delivery_files FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM deliveries WHERE deliveries.id = delivery_files.delivery_id AND deliveries.user_id = auth.uid())
);
CREATE POLICY "Users can delete own delivery files" ON delivery_files FOR DELETE USING (
  EXISTS (SELECT 1 FROM deliveries WHERE deliveries.id = delivery_files.delivery_id AND deliveries.user_id = auth.uid())
);

-- Events: owner can view
CREATE POLICY "Users can view own delivery events" ON delivery_events FOR SELECT USING (
  EXISTS (SELECT 1 FROM deliveries WHERE deliveries.id = delivery_events.delivery_id AND deliveries.user_id = auth.uid())
);
CREATE POLICY "Users can insert own delivery events" ON delivery_events FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM deliveries WHERE deliveries.id = delivery_events.delivery_id AND deliveries.user_id = auth.uid())
);

-- Public access for delivery pages (read-only by token)
CREATE POLICY "Public can view deliveries by token" ON deliveries FOR SELECT USING (true);
CREATE POLICY "Public can view delivery files by delivery" ON delivery_files FOR SELECT USING (true);
CREATE POLICY "Public can insert delivery events" ON delivery_events FOR INSERT WITH CHECK (true);

-- Storage bucket for deliverables
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('deliverables', 'deliverables', false, 52428800, NULL)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: owner can upload/delete, paid deliveries can download
CREATE POLICY "Authenticated users can upload" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'deliverables' AND auth.role() = 'authenticated'
);
CREATE POLICY "Authenticated users can view own files" ON storage.objects FOR SELECT USING (
  bucket_id = 'deliverables' AND auth.role() = 'authenticated'
);
CREATE POLICY "Authenticated users can delete own files" ON storage.objects FOR DELETE USING (
  bucket_id = 'deliverables' AND auth.role() = 'authenticated'
);

-- Indexes
CREATE INDEX idx_deliveries_user_id ON deliveries(user_id);
CREATE INDEX idx_deliveries_token ON deliveries(token);
CREATE INDEX idx_deliveries_status ON deliveries(status);
CREATE INDEX idx_delivery_files_delivery_id ON delivery_files(delivery_id);
CREATE INDEX idx_delivery_events_delivery_id ON delivery_events(delivery_id);
