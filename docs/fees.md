# Fees

PLUCO charges protocol fees only where the deployed contracts define them. Collection registration and marketplace listing have no PLUCO protocol fee; users still pay Base network gas for transactions.

All amounts are native ETH on Base (chain ID 8453). The marketplace credits sale proceeds onchain using pull payments; recipients withdraw their own credits. Primary mint fees in the reference collection are forwarded to its treasury in the mint transaction.

## Current contract settings

| Action | Who pays | Current setting | Contract limit |
| --- | --- | --- | --- |
| Register a collection | Registrant pays Base gas | No PLUCO protocol fee | No protocol fee |
| List a token | Seller pays Base gas | No PLUCO protocol fee | No protocol fee |
| Mint from the deployed reference collection | Minter | 2.5% of mint price to treasury | 10% maximum |
| Secondary sale on the deployed marketplace | Buyer | 2.5% of sale price to treasury | 5% maximum |
| Resale royalty | Buyer, from sale proceeds | 7.5% default on the reference collection | Collection owner can change the royalty setting |

The reference collection's 2.5% mint fee and the marketplace's 2.5% secondary-sale fee are the settings recorded in the verified Base deployment manifest. Newly launched collections choose their own primary mint fee during deployment, up to the contract's 10% cap. The marketplace owner can change the secondary-sale fee up to its 5% cap. The reference collection owner can change its EIP-2981 royalty setting; 7.5% is the deployed default, not an immutable promise. Third-party marketplaces decide whether and how to honor EIP-2981 royalties.

## Secondary-sale settlement

The V1 marketplace calculates the protocol fee and EIP-2981 royalty, then credits the seller, royalty receiver and treasury. The deployed V1 contract has documented limitations: a sufficiently high royalty can cause settlement to revert, and an existing listing can remain purchasable after its collection is delisted from the registry. The separately tested V2 proposal addresses these cases but is not deployed or enabled. Review [the V2 hardening notes](marketplace-v2-security-hardening.md) and [the internal V1 security review](SECURITY_REVIEW_NOTES.md) before relying on the marketplace.

## Treasury

The deployment manifest records the current treasury:

`0xcaEC37D3AdcE9a141BF5d78895cb3074Fae77AD9`

Primary mint fees are sent to the treasury by the reference collection. Secondary-sale fees are credited to the treasury in the marketplace and withdrawn through `withdraw()`. Check the deployed contract state and manifest before transacting; owner-controlled settings may change within the limits above.
