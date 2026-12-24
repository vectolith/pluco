# PLUCO artwork storage

PLUCO stores the original artwork image and its ERC-721 metadata JSON in the
`pluco-artwork` Supabase Storage bucket. The bucket is public for reads so
wallets and marketplaces can retrieve token metadata. Authenticated users can
write only within their own UID folder.

## Live project configuration

The storage migration has been applied to the Supabase project configured in
`lib/supabase.ts`. The live project was queried after the migration and
confirmed to contain:

- Public bucket: `pluco-artwork`.
- Maximum object size: 10 MiB.
- Allowed types: JPEG, PNG, WebP, GIF, and JSON.
- INSERT, UPDATE, and DELETE policies restricted to the authenticated user's
  first object-path segment matching `auth.uid()`.

The source of truth remains
`supabase/migrations/20261224000100_pluco_artwork_storage.sql`. GitHub Pages
does not run database migrations; apply this migration to any replacement or
new Supabase project before enabling creator uploads. The matching
`supabase/pluco-artwork-storage.sql` file is retained for manual setup.

## Storage and access model

- Bucket: `pluco-artwork`.
- Public reads: enabled so ERC-721 metadata and image URLs can be fetched by
  marketplaces.
- Writes: authenticated Supabase users only.
- Object path: `<auth.uid()>/<random-id>.<extension>` for artwork and
  `<auth.uid()>/<random-id>.json` for metadata.
- RLS: insert, update, and delete are limited to the authenticated user's
  first path segment.
- Accepted images: JPEG, PNG, WebP, and GIF, up to 10 MiB.
- Metadata: JSON with `name`, `description`, `image`, and `attributes`.

Wallet connection and PLUCO account authentication remain separate. The
creator must be signed into the PLUCO account to upload, then approve the
mint with the connected wallet.

Before either public mint or creator reserve mint, the mint page now fetches the
metadata document and its image. It checks for a JSON response, a non-empty
`name`, and an image URL that resolves to an image response. HTTPS and IPFS
URIs are supported; IPFS preflight uses the public `ipfs.io` gateway. The
wallet is not asked to authorize a mint if these checks fail. A successful
preflight is still only a point-in-time availability check; it does not make
Supabase-hosted files immutable.

## Persistence and portability

This is public Supabase object storage, not IPFS or Arweave. URLs remain
dependent on the configured Supabase project and its storage availability.
Do not describe these uploads as immutable or content-addressed. A future
decentralized-storage adapter can migrate the same metadata shape to
IPFS/Arweave without changing the ERC-721 metadata fields.

## Remaining production verification

The bucket and authorization policies are configured, but a complete
browser upload and subsequent public metadata fetch have not yet been
exercised with a real signed-in user and a real artwork file. Do not mark
creator uploads fully end-to-end verified until that test and a real mint
receipt are checked.

## Troubleshooting

- **Bucket not found:** confirm the website points to the intended Supabase
  project and that the migration is applied there.
- **Row-level security / permission error:** sign into PLUCO and confirm the
  session is valid and the storage policies are present.
- **Upload succeeds but mint fails:** the artwork and metadata may remain
  uploaded; verify the wallet is on Base, the selected collection is correct,
  and inspect the transaction revert reason before retrying.
- **Metadata not visible on a marketplace:** open the metadata URL and verify
  it returns JSON with a public HTTPS image URL. Marketplace indexing is
  external and may take time.
