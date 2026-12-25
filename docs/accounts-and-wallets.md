# Accounts and wallets

Every account gets a wallet address the moment they sign up, and can still connect any
external wallet (MetaMask, Coinbase, Rabby, a hardware wallet) with the existing connect
button. Both kinds of account can mint, list and buy.

## New account: passkey smart account

The address is an ERC-4337 smart account, created on the user's first visit (counterfactual
address computed at sign-up, deployed on first action).

- The key that controls it is a passkey on the user's device (Face ID, Touch ID, security
  key). pluco never holds a key and cannot move funds on its own.
- Transactions are signed as a user operation, approved by the passkey prompt.
- The user funds the wallet themselves on Base with ETH or any stablecoin on Base (USDC,
  USDT, DAI and the rest) and pays their own gas from the wallet's ETH (on Base that is
  cents). No sponsored gas: pluco pays nothing for user transactions.
- The balance shows the wallet's own ETH and stablecoin balances; the buy/mint button asks
  for the amount in the currency the price is set in, and accepts payment in ETH or any
  stablecoin.
- The account is controlled by its passkey plus an exportable recovery key, so the user can
  back it up whichever way they prefer (below).

## Backup

The user picks a backup method at sign-up and can add more later from settings. Any one of
them restores the wallet on a new device.

- Seed phrase, written down: 12 words generated on the device, shown once, never sent to
  pluco. Restoring with it on a new device recovers the smart account and replaces the
  passkey.
- Cloud keychain: the recovery key is encrypted with a key held in the device's secure
  storage (iCloud Keychain / Google Password Manager), so a new device signed into the same
  account restores it without typing words.
- Second passkey: a backup authenticator (another phone, a hardware key) added as an
  approver.
- Hardware wallet: a Ledger-style key added as an approver for users who have one.

## External wallet

The connect button stays as it is. The connected wallet is used for the session; the smart
account is not involved unless the user switches to it.

## Security rules

- No private key, seed or session key in the database, logs or email.
- Passkey prompts for any transaction that moves value; no silent signing.
- Session expiry, and re-auth for address changes and wallet export.
- Rate limits on account creation, per account and per IP.
- The export path (private key or passkey export) is available from settings; a user can
  leave with their wallet.
- Custody note: with passkey accounts pluco does not hold user funds and holds no keys.

## Configuration

| Setting | Purpose |
| --- | --- |
| Bundler URL | Sends user operations |
| WebAuthn relying party ID | Ties passkeys to pluco.pages.dev |
| Smart account factory address | Per chain, with the contracts |
