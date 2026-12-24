# PLUCO Art Contracts

Open art protocol for Vectolith, designed for Base. Art is the first product surface;
the wider network, wallet and indexer are separate roadmap components. The deployment manifest is stored at `art/deployments/base.json`. CI now verifies its Base mainnet transaction receipts, deployed bytecode, ownership and treasury state, fee settings, supply, mint price, registry status and EIP-2981 royalty configuration through the public Base RPC. The last recorded verification run (51562070187) reported that all three deployed executable runtimes matched the normalized Foundry artifacts after compiler metadata and constructor immutable slots were accounted for. The current CI workflow rechecks this after every contract-related change. The immutable supply, mint price and max-per-wallet values are read from chain and checked against the manifest. An internal pre-audit review is recorded in [`docs/SECURITY_REVIEW_NOTES.md`](../docs/SECURITY_REVIEW_NOTES.md); it identifies sale-availability, NFT delivery, admin configuration and collection-attribution risks for remediation or explicit acceptance in a future deployment. It is not an independent audit. Explorer verified-source status and an independent contract security review remain outstanding.

## Contracts (`src/`)

| Contract | Role |
| --- | --- |
| `VectolithRegistry.sol` | Open onchain index of ERC-721 collections. Artist, category, metadata URI, active flag. Holds no art, takes no fee. |
| `VectolithMarketplace.sol` | Non-custodial listings with EIP-2981 royalties and a protocol fee (default 2.5%, hard cap 5%). Pull-payment proceeds. |
| `VectolithOriginals.sol` | Reference collection: 1-of-1 tokens, each with its own metadata URI, immutable supply, provenance hash, owner reserve. |

## Build

```bash
cd contracts
npm install
npm run compile        # writes ABI + bytecode to ./artifacts
```

Compiler: solc 0.8.26, evmVersion cancun, optimizer 200 runs.

## Deploy

Base mainnet only (chain 8453). There is no testnet target in these scripts. This is
a deployment procedure. The manifest records a claimed deployment; verify its transactions and deployed state independently before relying on it:

```bash
PRIVATE_KEY=0x... node deploy-protocol.mjs --fee 250
```

Mainnet gas is real ETH. After deployment, verify the transaction and deployed bytecode,
record the deployer and owner/admin roles, then set the verified addresses on the site.

Fees are native ETH on Base and go to the treasury, which defaults to
`0xcaEC37D3AdcE9a141BF5d78895cb3074Fae77AD9` in both deploy scripts. Set `TREASURY=0x...`
only to override it.

Then deploy a collection if you want the reference one:

```bash
PRIVATE_KEY=0x... node deploy.mjs --supply 100 --price 0.005 --per-wallet 3
```

The scripts print the addresses to set on the site:
`NEXT_PUBLIC_VECTOLITH_REGISTRY`, `NEXT_PUBLIC_VECTOLITH_MARKETPLACE`,
`NEXT_PUBLIC_VECTOLITH_ART_CONTRACT`, `NEXT_PUBLIC_VECTOLITH_CHAIN_ID`.

## Verify the declared Base deployment

Run `bash scripts/verify-base-deployment.sh` from this directory. The script uses the public Base RPC (`https://mainnet.base.org`) without an API key. It checks the eight manifest transactions, expected contract addresses, non-empty deployed bytecode, owner and treasury roles, marketplace registry, configured fees, supply, mint price, active collection registration, mint/list state and the EIP-2981 royalty receiver/rate. The GitHub Actions contract workflow runs this after the Foundry test suite.

These checks confirm current chain state against the manifest and compare deployed executable runtime logic with the current Foundry artifacts after compiler metadata and constructor immutables are normalized. They do not establish explorer verified-source status or replace an independent security audit.

## Why Base and not VECTOLITH chain yet

VECTOLITH will be its own OP Stack L2, settling to Ethereum on the same spec Base uses.
Until it has wallets, liquidity and an indexer, art minted there would be invisible.
Base gives distribution today and the contracts are portable to VECTOLITH later, unchanged.


## Immutable V1 and successor contracts

The Base V1 contracts are deployed and immutable. Keep their source and manifest aligned with the verified deployment. Do not patch V1 source in place to simulate a live upgrade. Any security remediation or feature change must be introduced as a separately named successor contract with its own tests, deployment plan, migration controls and explicit release approval. The proposed V2 contracts are separate, not deployed, and must not be represented as active until independently verified.


## V2 successor proposals

`src/VectolithMarketplaceV2.sol` and `src/VectolithOriginalsV2.sol` are separate, non-deployed successor contracts. Their 26 adversarial tests are included in the full `forge test` suite. The marketplace suite covers royalty/fee settlement boundaries, malformed or reverting EIP-2981 interfaces, ERC-165 failures, safe NFT delivery to contract buyers and zero-address controls. The originals suite covers pull-payment accounting, treasury failure behavior, zero-address controls, sale/price/wallet gates, provenance immutability and royalty compatibility. See [`docs/marketplace-v2-security-hardening.md`](../docs/marketplace-v2-security-hardening.md). These contracts do not alter V1 or authorize deployment/migration.


## V2 successor proposals

`src/VectolithMarketplaceV2.sol` and `src/VectolithOriginalsV2.sol` are separate, non-deployed successor contracts. Their 26 adversarial tests are included in the full `forge test` suite. The marketplace suite covers royalty/fee settlement boundaries, malformed or reverting EIP-2981 interfaces, ERC-165 failures, safe NFT delivery to contract buyers and zero-address controls. The originals suite covers pull-payment accounting, treasury failure behavior, zero-address controls, sale/price/wallet gates, provenance immutability and royalty compatibility. See [`docs/marketplace-v2-security-hardening.md`](../docs/marketplace-v2-security-hardening.md). These contracts do not alter V1 or authorize deployment/migration.


## V2 verified collection directory

`src/VectolithRegistryV2.sol` is a separately deployed successor proposal. Unlike V1,
it requires a contract to expose both ERC-721 and ERC-721 Metadata interfaces and to
return a valid, non-zero `owner()` controller. Registration is accepted only from
that current controller. Ownerless collections are deliberately rejected rather than
assigning an arbitrary registrant a misleading verified identity.

The registry records the verified collection controller at registration time. This
is evidence of collection-level administrative control, **not proof of authorship
of every token or artwork**. Consumer surfaces must label this as a verified
collection controller, not as an independently verified artist. The recorded
controller remains the registry identity if the collection later transfers its
`owner()`; re-registration is not supported. A future creator-attestation system
would need a separate, explicit proof model.

`VectolithMarketplaceV2.sol` now accepts `VectolithRegistryV2`, so V2 marketplace
eligibility uses the stricter registry. The V1 registry, marketplace, collection,
deployment manifest and their deployed Base addresses remain unchanged. V2 remains
undeployed and must pass the full contract suite, deployment review, and explicit
release approval before any deployment or migration.


## Consumer-facing attribution language

The V2 registry records a **verified collection controller**: the wallet that demonstrated current collection-level administrative control when registering. This is not proof that the controller personally created every artwork or token in the collection. Consumer pages must not convert this signal into a "verified artist" or "verified creator" badge. Until a separate creator-attestation mechanism is implemented and independently reviewed, describe artist/creator identity as self-claimed or unverified where applicable. Do not imply legal identity verification from an onchain wallet signature.


## Creator attestation V2 proposal

`src/VectolithCreatorAttestationV2.sol` is an opt-in EIP-712 signed-claim prototype. It accepts EOA signatures and ERC-1271 smart-wallet signatures, supports expiry and creator-controlled revocation, and permits competing claims to remain separately inspectable. Token-scoped claims require the ERC-721 token to exist when the claim is submitted; collection-wide claims use the `COLLECTION_WIDE` sentinel. These checks prove only that the signing key authorized the stated claim and, for token claims, that the token existed at submission. They do **not** verify legal identity, copyright ownership or the truth of authorship. It is not deployed, is not integrated into consumer badges, and requires independent review before any release.


## USDC marketplace successor (not deployed)

PLUCOUSDCMarketplace is a separately named successor that settles purchases, escrowed offers, refunds, seller proceeds, royalties and protocol fees exclusively in ERC-20 USDC. It uses SafeERC20 and six-decimal token units. The Base deployment script pins settlement to Circle's native Base USDC contract at `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`, verifies the token's onchain symbol and decimals, and checks constructor state and runtime bytecode after deployment. It does not accept native ETH as sale or offer consideration.

Compile and test with `npm run compile` and `forge test`. The explicit mainnet deployment command is `npm run deploy:usdc:base`; it requires a funded deployer and a private key supplied only through the environment. Do not run it without release approval. The script writes a deployment manifest only after a confirmed receipt and state checks. The current ETH marketplace and its existing listings remain immutable; this USDC successor is not active until separately deployed, independently reviewed, verified on Base, and the consumer frontend is migrated. The frontend must not advertise USDC settlement before that cutover is complete.
