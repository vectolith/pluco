# Public hosting

PLUCO is exported as a static Next.js site and has two independent public hosting paths.

## Cloudflare Pages (primary)

- Project: `pluco`
- Production branch: `main`
- Build command: `npm ci --no-audit --no-fund && npm run build`
- Output directory: `out`
- Node.js: `26` (matches `.nvmrc`)
- `NEXT_PUBLIC_BASE_PATH`: empty string
- Preview deployments: disabled; the GitHub Pages `gh-pages` branch is an already-built artifact and must not be treated as a source branch.

The Pages Git integration builds directly from `main`. No custom domain or paid hosting plan is required. Production is not considered released until the Cloudflare Pages deployment for the latest `main` commit completes successfully and the homepage, routes, JavaScript and CSS assets are checked on the public `pages.dev` hostname.

## GitHub Pages (fallback)

The existing GitHub Pages workflow builds with `NEXT_PUBLIC_BASE_PATH=/pluco-network`, publishes the static export to `gh-pages`, and smoke-tests the homepage, static assets, key routes and Supabase Auth endpoints.

Public fallback: https://vectolith.github.io/pluco-network/

## Runtime constraints

Both hosts serve the static export. Browser-side wallet connections and public Base RPC/API requests work from the client. Do not put private keys, seed phrases, Supabase service-role keys, paid API secrets or other server credentials in `NEXT_PUBLIC_*` variables or the static bundle.

A successful static build or deployment does not verify a wallet-signed transaction. Quote, approval, swap and confirmed-receipt checks require a real connected wallet and explicit user confirmation.
