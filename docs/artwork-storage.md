# PLUCO artwork storage setup

PLUCO's creator upload flow stores the original image and its ERC-721 metadata JSON in the project's Supabase Storage bucket. The bucket is public for reads so wallets and marketplaces can retrieve token metadata; writes are restricted to authenticated PLUCO accounts and each account's own UID folder.

## One-time project setup

1. Open the Supabase project configured in `lib/supabase.ts`.
2. Open **SQL Editor**.
3. Either apply the versioned migration `supabase/migrations/20261224000100_pluco_artwork_storage.sql` with your Supabase migration workflow, or run the complete SQL in [`supabase/pluco-artwork-storage.sql`](../supabase/pluco-artwork-storage.sql) from the SQL Editor.
4. Confirm that the `pluco-artwork` bucket exists and is public.
5. Sign in to PLUCO with an email/password account, connect a Base wallet, and test an upload with a small image before minting.

Both setup files create or update the bucket and recreate the three object policies. The storage migration is versioned with the application; GitHub Pages deployment does not execute database migrations. Apply it to the configured Supabase project before relying on creator uploads. No service-role key is exposed to the static website.

## Storage and access model

- Bucket: `pluco-artwork`
- Public reads: enabled so ERC-721 metadata and image URLs can be fetched by marketplaces.
- Writes: authenticated Supabase users only.
- Object path: `<auth.uid()>/<random-id>.<extension>` for artwork and `<auth.uid()>/<random-id>.json` for metadata.
- RLS: insert, update and delete are limited to the authenticated user's first path segment.
- Accepted images: JPEG, PNG, WebP and GIF, up to 10 MiB.
- Metadata: JSON with `name`, `description`, `image` and `attributes` fields.

Wallet connection and PLUCO account authentication remain separate. The creator must be signed into the PLUCO account to upload, then approve the mint with the connected wallet.

## Persistence and portability

This is public Supabase object storage, not IPFS or Arweave. URLs remain dependent on the configured Supabase project and its storage availability. Do not describe these uploads as immutable or content-addressed. A future decentralized-storage adapter can migrate the same metadata shape to IPFS/Arweave without changing the ERC-721 metadata fields.

## Troubleshooting

- **Bucket not found:** the SQL setup has not been applied to the configured Supabase project.
- **Row-level security / permission error:** sign into PLUCO and confirm the storage policies are present.
- **Upload succeeds but mint fails:** the artwork and metadata remain uploaded; verify the wallet is on Base, the selected collection is correct, and the mint transaction's revert reason before retrying.
- **Metadata not visible on a marketplace:** open the metadata URL and verify it returns JSON with a public HTTPS image URL. Marketplace indexing is external and may take time.
