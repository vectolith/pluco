-- PLUCO public artwork storage
-- Apply once in the Supabase SQL Editor for the project configured in lib/supabase.ts.
-- Objects are public to read; only authenticated users can write within their own UID folder.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pluco-artwork',
  'pluco-artwork',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/json']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "PLUCO creators upload own artwork" on storage.objects;
create policy "PLUCO creators upload own artwork"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'pluco-artwork'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "PLUCO creators update own artwork" on storage.objects;
create policy "PLUCO creators update own artwork"
on storage.objects for update
to authenticated
using (
  bucket_id = 'pluco-artwork'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'pluco-artwork'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "PLUCO creators delete own artwork" on storage.objects;
create policy "PLUCO creators delete own artwork"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'pluco-artwork'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);
