

## Consumer creator-claim submission

The consumer route `/claims` provides a real wallet-connected submission flow for the deployed attestation ABI. It constructs the EIP-712 payload using the connected Base account, reads the creator nonce from the configured contract, signs the exact typed payload, submits `attest`, waits for a successful receipt, and links to the Base transaction. It supports collection-wide claims and token-scoped claims, optional content digests and optional expiry.

The route deliberately reports the feature as unavailable until `NEXT_PUBLIC_VECTOLITH_CREATOR_ATTESTATION` or `creatorAttestation` in runtime `/config.json` contains a valid address. No address is invented and no V2 contract is deployed by this change. The contract must be independently reviewed and deployed before consumers can submit claims. The flow does not yet provide an indexed public claims history or independent evidence review; those remain separate release gates.


## Evidence references and public dispute notices

Creator authorizations bind an evidence-document URI as an EIP-712 string field. The contract accepts HTTPS, IPFS, or Arweave URI schemes, rejects whitespace/control characters, and caps the URI at 512 bytes. The URI should resolve to a public evidence document containing the exact authorship statement; the statement hash in the signed authorization can be checked against that text. A URI is a pointer, not a guarantee that its contents will remain available or are truthful.

Any wallet may publish one public dispute notice per claim using `reportClaim`. The notice contains a reason digest and an evidence URI. It does not deactivate the claim, adjudicate the allegation, or imply that PLUCO has reviewed it. Reports are immutable public allegations and the reporter pays the transaction fee. The product must label them as community-submitted reports, not findings.

The contract remains an undeployed proposal. No address or deployment block is configured. Public history must remain unavailable until an independently reviewed deployment and its actual deployment block are supplied.


## Live marketplace activity

The activity feed verifies the deployed V1 marketplace creation transaction against the configured marketplace address, derives the deployment block from its mined receipt, and reads actual `Listed`, `PriceUpdated`, `Delisted`, and `Sold` event logs from Base in bounded 2,000-block windows. It resolves collection names from the collection contracts and timestamps from the mined blocks. It does not infer historical sales from currently active listings. The deployment transaction hash is copied from the checked-in Base deployment manifest; no block number is guessed.


### Evidence document format

Before a wallet signature is requested, the browser fetches the supplied public evidence URI and verifies that its content contains the exact statement entered in the form. Plain-text documents must contain only that statement. JSON documents must include a string `statement` field. If an artwork content hash is supplied, the JSON document must also include a matching string `contentHash` field. The browser refuses to request a signature when the fetched document cannot be read or its statement/hash does not match. This checks document consistency, not the truth of the authorship claim. Public evidence URLs must allow browser CORS access and must not contain private information.


## Token ownership history

Item detail reads the current ERC-721 owner using `ownerOf`. For VECTOLITH Originals, it verifies the configured deployment transaction against the collection address and reads token-specific ERC-721 `Transfer` logs from Base in bounded 2,000-block windows. Other collections show the current `ownerOf` result when available but are not presented with historical transfers until their deployment source and indexing scope are verified. This prevents guessed ownership timelines.


Report evidence documents follow the same public-document constraints. Plain text must equal the submitted report reason after trimming; JSON documents must include a string `reason` field with that exact text. The browser verifies this before asking the wallet to submit the report transaction. This prevents a mismatched pointer from being submitted through the official UI, but does not establish that an allegation is true.


### Versioned claim identifiers

Each signed claim receives a unique identifier derived from its collection, token scope, creator wallet and creator nonce. Reattesting creates a new claim record instead of overwriting the earlier one. The previous version is marked superseded and remains queryable; reports continue to reference the exact version they were filed against. Reports reference the exact versioned claim ID, so a later claim cannot silently replace the subject of an earlier report. The three-argument `claimId` view returns the latest version for a tuple; `getClaimById` retrieves a specific immutable version.
