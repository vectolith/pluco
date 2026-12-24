-- PLUCO public artwork and ERC-721 metadata storage.
-- Apply this migration to the Supabase project used by lib/supabase.ts.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pluco-artwork',
  'pluco-artwork',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/json']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "PLUCO users upload their own artwork" on storage.objects;
create policy "PLUCO users upload their own artwork"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'pluco-artwork'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "PLUCO users replace their own artwork" on storage.objects;
create policy "PLUCO users replace their own artwork"
on storage.objects for update to authenticated
using (
  bucket_id = 'pluco-artwork'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'pluco-artwork'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "PLUCO users delete their own artwork" on storage.objects;
create policy "PLUCO users delete their own artwork"
on storage.objects for delete to authenticated
using (
  bucket_id = 'pluco-artwork'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);
