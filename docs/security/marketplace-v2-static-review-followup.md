# Marketplace V2 Security Review — Static Review Follow-up

**Scope:** Static review of `contracts/src/VectolithMarketplaceV2.sol` and its current test suite on the repository main branch. This is not an independent audit, a runtime test, or a deployment approval.

## Reviewed controls

- Registry activity is checked at listing and purchase.
- Token ownership is rechecked at purchase; safe transfer is used.
- Sale proceeds are credited (fee, royalty, seller) instead of pushed during purchase.
- Purchase and withdrawal use ReentrancyGuard.
- Fee is reserved before royalty calculation; royalty is capped to the remaining sale proceeds.
- Royalty interface responses are length- and value-validated.
- Registry/treasury setters reject zero addresses; fee is capped at 500 basis points.
- Listing closure and transfer/credit operations are transaction-atomic.

## Follow-up test matrix

These are recommended tests to add before deployment, not claims of defects.

1. **Reentrancy adversaries:** royalty receiver and seller/buyer contracts attempting callbacks during buy and withdraw; assert no double-credit, duplicate transfer, or state corruption.
2. **Ownership/approval drift:** seller transfers token away after listing; seller revokes approval; assert purchase fails and listing state/ETH remain unchanged.
3. **Registry replacement and status:** registry owner/admin changes activity between listing and buy; marketplace registry pointer changed; assert intended behavior and clearly document owner trust.
4. **Royalty response edge cases:** supportsInterface reverts, returns empty/short/long data, noncanonical bool, royaltyInfo short/long data, receiver high bits set, zero receiver, and extreme royalty values.
5. **Settlement invariants:** fuzz price and fee (0–500 bps), royalty percentages/amounts and receiver; total credits must equal sale price and never exceed it; rounding behavior should be deterministic.
6. **Withdrawal adversaries:** recipient reverting, gas-consuming, or reentering; failed withdrawal must preserve credit, successful withdrawal must zero credit before transfer.
7. **Listing lifecycle:** replacing a listing, cancel/update-price permissions, inactive listings, ID boundaries and activeListing pointer consistency.
8. **ERC721 edge cases:** collection reverts in ownerOf/approval, transferFrom behavior, receiver rejection, malicious token callback; verify failures roll back all state and payment.
9. **Admin trust and change events:** registry, treasury, fee changes; ensure operational documentation discloses owner control and event monitoring.
10. **Invariant/property tests:** listing active iff pointer consistency (within expected lifecycle), ETH solvency >= aggregate credits, and credits conservation across randomized sale/withdraw sequences.

## Static review observations / risks to disclose

- The marketplace owner controls registry pointer, treasury, and fee (up to 5%). These are privileged trust surfaces; deployment should use a multisig and consider timelock policy.
- Registry activity is only as trustworthy as the configured registry and its administrator.
- Collection behavior remains external and untrusted; safeTransferFrom and royalty calls can revert and cause a purchase to fail (expected fail-closed behavior).
- The V2 contract has no emergency pause in the reviewed source. Evaluate whether a pause mechanism is warranted, with carefully scoped authority and tests, before deployment.
- Pull-credit withdrawals make purchase settlement independent of recipient transfer success, but users still depend on the contract's ETH balance and withdrawal execution.
- This review does not establish absence of vulnerabilities. Independent audit, executed test suite, deployment verification, and operational review remain prerequisites.

## Registry controller transfer hardening — 24 December 2026

A follow-up review identified a stale-authorization edge case in the proposed V2 registry: the initial implementation authorized metadata and status changes against the controller address captured at registration. If the collection later transferred ownership, the former controller could retain those registry permissions until the registry's recorded controller changed.

The V2 registry now checks the collection's live `owner()` response for controller-only status and metadata operations. The new `syncController(collection)` operation lets the current collection owner update the recorded controller and move the collection between the controller indexes. A former owner is rejected immediately after ownership transfer, even before synchronization. The registry owner retains the separate emergency force-delist authority.

Regression coverage added:
- Former controller cannot update metadata or collection status after ownership transfer.
- New controller can update metadata and status immediately, before snapshot synchronization.
- Synchronization updates `controllerOf` and moves the collection from the former controller index to the new controller index.

Verification evidence for the code revision `5f70f9a918f0e7e6cb26c6f1e3ac44432d35021d`:
- Foundry: 154 passed, 0 failed, 0 skipped.
- Application audit, tests, lint, typecheck and production build: passed.
- Contract verification and public Base deployment/runtime checks: passed.
- GitHub Pages publication and smoke test: passed.

This is an internal engineering correction and regression test, not an independent audit. The V2 contracts remain undeployed and are not authorized for production use. Ownership interfaces are external dependencies: collections that renounce ownership or stop returning a valid `owner()` response cannot exercise controller-only registry functions; the registry owner can still force-delist them.

## Deployment gate

Do not deploy or migrate marketplace traffic based solely on this document. Require full Foundry tests, CI, adversarial/invariant coverage, independent audit, deployment reproducibility, verified source, and a documented migration/rollback plan.
