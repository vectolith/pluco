# Collections

A collection is one ERC-721 contract per creator, deployed through the factory.

## Creating a collection

```bash
PLUCOCollectionFactory.create(name, symbol, royaltyBps, firstTokenURI)
```

Deploys a `PLUCOCollection` owned by the caller, mints token 1 (the collection's first
artwork, `firstTokenURI`) to the creator, and records the collection in
`collectionsByCreator`. Anyone can call `create`; the collection belongs to whoever called.
A collection cannot exist without art: an empty `firstTokenURI` reverts.

The creator then registers it with the registry in their own call:

```bash
VectolithRegistry.register(collection, name, category, metadataURI)
```

so the registry records them as the artist. The factory does not register, since the
registry sets the artist to the caller.

## PLUCOCollection

| Property | Value |
| --- | --- |
| Cap | 200 tokens, fixed at deploy (`MAX_SUPPLY`), token ids 1..200 |
| First token | Token 1 minted to the creator at deploy with `firstTokenURI` |
| Minting | `mint(uri)` by the owner (the creator) only; no public mint |
| Metadata | One URI per token, set at mint; collection cover and banner optional (see [collection-metadata.md](collection-metadata.md)) |
| Royalty | EIP-2981 default royalty to the creator, set at deploy, max 20% (`MAX_ROYALTY_BPS`) |
| Trading | Listed and sold on the shared marketplace like any registered ERC-721 |

Supply cannot rise above 200, the royalty receiver and rate cannot change, and a token
once minted stays in the collection. Ownership of the collection contract is transferable
only by the creator.

## Tests

`contracts/test/PLUCOCollection.t.sol` covers creation, owner-only minting, the 200 cap,
per-token URIs, royalty info and the royalty cap, ERC-165 support, and registration
through the registry.
