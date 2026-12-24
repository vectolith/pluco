# PLUCO account identity

The deployed website currently uses Supabase Auth for PLUCO email/password
accounts. The browser client is configured in `lib/supabase.ts`, and
`components/account-gate.tsx` restores sessions, signs users in, and creates
accounts. The site is static on GitHub Pages; Supabase provides the hosted
authentication service.

A PLUCO account and a connected wallet are separate identities. Signing in
does not prove wallet ownership, link a wallet, or authorize marketplace
transactions. Wallet connection and transaction signing remain the
responsibility of the Reown wallet integration.

The Keycloak and PostgreSQL files in this directory are an optional,
self-hosted identity-service scaffold. They are not used by the deployed
website and must not be presented as an active authentication path. Do not
start or expose this stack as a replacement without implementing and verifying
a complete OIDC authorization-code flow with PKCE, callback handling, account
linking rules, and production operations.

The OpenSea link on the connect page opens the connected wallet's public
profile; it does not authenticate with OpenSea. No OpenSea OAuth/login
integration is included.

## Current account implementation

- Provider: Supabase Auth.
- Client: `lib/supabase.ts`, using the public Supabase URL and publishable
  key. No service-role key belongs in browser code.
- UI: `components/account-gate.tsx`.
- Supported flows in the current UI: email/password sign-up and sign-in,
  session restoration, and sign-out through the account controls.
- Account identity is not wallet ownership. Any future wallet linking must
  verify a one-time wallet signature challenge rather than trusting a
  connected address alone.

Configure email confirmation, password policy, leaked-password protection,
SMTP, and recovery behavior in the Supabase project. Test sign-up, confirmation,
sign-in, session restoration, recovery, and sign-out before changing account
flows.

## Optional self-hosted Keycloak scaffold

This stack is not connected to the current site. If it is deliberately adopted
in a future migration, run it only on a host you control with persistent
storage, public HTTPS, backups, updates, monitoring, and an incident-response
plan. Pin container images to reviewed digests; configure a trusted reverse
proxy, verified SMTP, MFA for administrators, and tested recovery procedures.
Never expose the database or Keycloak's loopback port publicly, and never put
provider credentials or administrator passwords in `NEXT_PUBLIC_*`.

Before switching providers, document the migration and account-linking plan
and prove that existing Supabase users can retain access without accidental
account duplication or takeover.
