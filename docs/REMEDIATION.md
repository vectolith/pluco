# Dependency and release remediation — 2026-12-24

## Current verified state

Both npm dependency trees are clean at the recorded revision.

| Scope | Vulnerable dependency found | Remediation | Locked version |
| --- | --- | --- | --- |
| Application | `es-toolkit` through Reown / WalletConnect | Root package override | `1.53.1` |
| Application | `semver` through Reown AppKit | Version-specific root override | `7.8.6` |
| Solidity tooling | `semver` in the contract toolchain | Contract package override | `5.7.3` |

The fixes address the December 2026 advisories for code injection in `es-toolkit/compat` and regular-expression denial of service in `semver`. The overrides preserve the current Reown AppKit major version rather than forcing the breaking downgrade proposed by `npm audit fix --force`.

The refreshed lockfiles are committed on `main`. The dependency refresh workflow regenerates both lockfiles from the declared overrides, installs from each lockfile, audits both trees, runs the application checks and compiles the Solidity artifacts, then commits any lockfile changes and dispatches the release verification workflows.

## Required CI gates

- Application: `npm ci`, `npm audit --audit-level=low`, `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build`.
- Contract tooling: `npm --prefix contracts ci`, `npm --prefix contracts audit --audit-level=low`, and `npm --prefix contracts run compile`.
- Contracts: Foundry compilation and tests, deployment-verifier syntax and runtime-verifier tests, then public Base RPC verification against the deployment manifest.
- Deployment: repeat the application gates before publishing GitHub Pages, then smoke-test the published homepage, JavaScript and CSS assets, and Supabase Auth health/configuration.

## Latest successful evidence

All of the following runs completed successfully on `main` revision `4469f1cfb6228d6f8789c1611c5e6f3d3d9c1688`:

- [Dependency lockfile refresh](https://github.com/vectolith/pluco-network/actions/runs/51561845045) — both dependency audits, tests, lint, TypeScript, Next.js build and Solidity artifact compilation.
- [Application build check](https://github.com/vectolith/pluco-network/actions/runs/51562063339) — dependency audit, tests, lint, TypeScript and production build.
- [GitHub Pages deployment](https://github.com/vectolith/pluco-network/actions/runs/51562066819) — all pre-deployment gates, publication and deployment smoke test.
- [Contract verification](https://github.com/vectolith/pluco-network/actions/runs/51562070187) — contract dependency audit, Solidity compilation and Foundry tests, verifier checks and public Base deployment/runtime verification.

## Remaining release limitations

Passing CI is not an independent security audit and does not prove every real-user transaction path.

- The deployed V1 contracts are immutable. Their known settlement and registry limitations are documented in [the V2 hardening notes](marketplace-v2-security-hardening.md). V2 remains a separate, non-deployed proposal and must not be treated as active.
- Explorer verified-source status and an independent specialist review of the exact deployed contracts remain outstanding.
- CI verifies that Supabase Auth is reachable and configured, but no valid user account session was tested.
- No wallet signature, mint, listing, purchase or withdrawal was submitted as part of these checks. Real transactions require a user's wallet approval and funds.

## Reproduction

From the repository root:

```bash
npm ci
npm audit --audit-level=low
npm test
npm run lint
npm run typecheck
npm run build

npm --prefix contracts ci
npm --prefix contracts audit --audit-level=low
npm --prefix contracts run compile

cd contracts
forge test
```
