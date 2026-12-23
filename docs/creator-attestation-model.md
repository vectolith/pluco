

## Consumer creator-claim submission

The consumer route `/claims` provides a real wallet-connected submission flow for the deployed attestation ABI. It constructs the EIP-712 payload using the connected Base account, reads the creator nonce from the configured contract, signs the exact typed payload, submits `attest`, waits for a successful receipt, and links to the Base transaction. It supports collection-wide claims and token-scoped claims, optional content digests and optional expiry.

The route deliberately reports the feature as unavailable until `NEXT_PUBLIC_VECTOLITH_CREATOR_ATTESTATION` or `creatorAttestation` in runtime `/config.json` contains a valid address. No address is invented and no V2 contract is deployed by this change. The contract must be independently reviewed and deployed before consumers can submit claims. The flow does not yet provide an indexed public claims history or independent evidence review; those remain separate release gates.
