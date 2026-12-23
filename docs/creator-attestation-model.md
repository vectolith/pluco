# Creator attribution and attestation model

**Status:** Design specification only. No contract deployment or migration is authorized by this document.

## Product requirement

PLUCO serves creators and collectors. Attribution must help a collector understand who claims to have made a work, what evidence supports that claim, and who controls the collection. It must not turn an administrative wallet check into a false claim of artistic authorship.

## Separate claims

1. **Collection controller** — a wallet that demonstrated collection-level administrative control under the V2 registry at registration time.
2. **Creator claim** — a wallet explicitly claims authorship of a collection or a specific token.
3. **Creator attestation** — a creator claim accompanied by a cryptographic signature over a clearly scoped statement.
4. **Independent verification** — a separate review process backed by disclosed evidence and an accountable reviewer. A wallet signature alone is not independent verification or proof of legal identity.

No one status may be silently promoted into another.

## Proposed signed claim

Use EIP-712 typed structured data for an opt-in creator claim. The signed payload should bind the chain ID and verifying contract; collection address; optional token ID; creator wallet; claim type and versioned statement hash; nonce and issuance timestamp; optional expiry; and optional content/metadata digest.

The signature proves that the signing key authorized that exact scoped claim. It does not prove the signer is a natural person, that the claim is truthful, or that the signer created the artwork.

## Verification and lifecycle

- Recover the signer from the typed-data signature and require it to equal the declared creator wallet.
- Use per-creator nonces or claim identifiers to prevent replay.
- Make scope explicit: collection-wide claims must not be displayed as token-specific proof, and vice versa.
- Support expiry and revocation. Revocation must be attributable and visible; expired or revoked claims must not render as current.
- Preserve the signed payload and verification result so the UI can explain exactly what was signed.
- Do not let the collection controller sign on behalf of a creator unless the controller is also the declared creator wallet.
- Do not allow an administrator to silently rewrite a creator claim.
- Treat contract transfers and controller changes separately from creator attribution. A collection transfer must not automatically rewrite authorship.

## Consumer presentation

Use plain-language labels with a visible explanation:

- **Collection controller** — “This wallet controls collection settings.”
- **Creator-claimed** — “This wallet signed a claim that it created this work.”
- **Independently reviewed** — only after a documented review process exists; show who reviewed it, what evidence was checked, and when.
- **Unverified** — no supported creator claim is available.

Never use a generic green checkmark or the phrase “verified artist” for a signature-only claim. Let collectors open the evidence details before purchase.

## Privacy and abuse controls

- Do not require legal names, government IDs, or public personal data for a wallet signature.
- Do not publish private evidence or personal contact information onchain.
- Provide a dispute and correction path before introducing independent-verification badges.
- Avoid permanent, non-revocable claims that can mislead collectors after a key compromise or attribution dispute.
- Document moderation, impersonation reports, evidence retention, appeal and reviewer accountability before offering human verification.

## Implementation gates

Before writing or deploying a contract:

1. Choose whether claims are stored onchain or emitted as events with offchain indexed payloads; document cost, availability and privacy tradeoffs.
2. Specify EIP-712 domain separation, canonical encoding, nonce ownership, expiry, revocation, and upgrade/migration behavior.
3. Threat-model compromised keys, copied signatures, malicious collection controllers, duplicate claims, replay across chains/contracts, metadata changes, and disputes.
4. Implement adversarial Foundry tests for every authorization and lifecycle boundary.
5. Review the consumer wording and badge semantics against the exact contract guarantees.
6. Complete independent contract review and explicit release approval.

V1 contracts and the configured Base deployment remain untouched. The V2 registry and marketplace remain undeployed. This specification does not authorize deployment, migration, or any claim that creator verification is already available.


## Prototype status

A non-deployed prototype now exists at `contracts/src/VectolithCreatorAttestationV2.sol`, with adversarial tests in `contracts/test/VectolithCreatorAttestationV2.t.sol`. It uses EIP-712 domain separation, per-creator nonces, a submit-by deadline, optional claim expiry, creator-only revocation, and a distinct claim ID per collection/token/creator tuple. Anyone can relay a valid creator signature. The contract emits claim events but does not provide onchain enumeration; a consumer-facing evidence view will require a reliable event indexer or equivalent discovery layer. The prototype is not independently audited, not deployed, and not connected to any UI badge.
