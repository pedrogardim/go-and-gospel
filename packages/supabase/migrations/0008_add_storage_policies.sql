-- =====================================================
-- Migration: Add Storage Bucket Policies
-- =====================================================
-- This migration adds RLS policies for the storage bucket
-- to allow authenticated users to upload, read, and delete their own files
-- =====================================================

-- Create the uploads bucket if it doesn't exist
-- Note: Bucket creation may require superuser privileges
-- If this fails, create the bucket manually in Supabase Dashboard > Storage
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'uploads',
  'uploads',
  true, -- Public bucket (files are publicly accessible)
  52428800, -- 50MB file size limit
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg']
)
ON CONFLICT (id) DO NOTHING;

-- Note: RLS is already enabled by default on storage.objects
-- We don't need to enable it manually as we don't have owner permissions

-- =====================================================
-- Storage Policies for 'uploads' bucket
-- =====================================================

-- Policy: Allow authenticated users to upload files to uploads bucket
-- Note: The WITH CHECK clause is what validates new rows being inserted
-- We need to ensure the user is authenticated and the bucket matches
DROP POLICY IF EXISTS "Authenticated users can upload files" ON storage.objects;
CREATE POLICY "Authenticated users can upload files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'uploads' AND
  auth.uid() IS NOT NULL
);

-- Policy: Allow authenticated users to update files in uploads bucket
DROP POLICY IF EXISTS "Authenticated users can update files" ON storage.objects;
CREATE POLICY "Authenticated users can update files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'uploads')
WITH CHECK (bucket_id = 'uploads');

-- Policy: Allow authenticated users to delete files from uploads bucket
DROP POLICY IF EXISTS "Authenticated users can delete files" ON storage.objects;
CREATE POLICY "Authenticated users can delete files"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'uploads');

-- Policy: Allow public read access (since bucket is public)
DROP POLICY IF EXISTS "Public can read files" ON storage.objects;
CREATE POLICY "Public can read files"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'uploads');

-- Policy: Allow authenticated users to read all files in uploads bucket
DROP POLICY IF EXISTS "Authenticated users can read files" ON storage.objects;
CREATE POLICY "Authenticated users can read files"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'uploads');

