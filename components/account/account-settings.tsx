"use client";

/**
 * Account settings + linked accounts (OpenSea-style): the sign-in
 * methods linked to the account wallet — email, Google, passkeys and
 * wallets — with link/unlink controls through Privy. Only the embedded
 * email/Google/passkey session has an account to manage; an external
 * wallet connection says so honestly instead of showing someone else's
 * linked accounts. Adding a passkey stays available here even after
 * the post-login prompt was dismissed.
 */

import { useState, useSyncExternalStore } from "react";
import { Fingerprint, Loader2, Mail, Plus, ImagePlus, Trash2, Wallet } from "lucide-react";
import { GoogleIcon, MetaMaskIcon } from "@/components/ui/brand-icons";
import { useWallet } from "@/components/account/wallet-provider";
import { hasLinkedKind, type LinkedAccountSummary } from "@/lib/wallet/linked-accounts";
import { metamaskDappDeepLink } from "@/lib/wallet/link-wallet";
import { WalletAvatar, usePreferredName } from "@/components/account/wallet-avatar";
import { PREFERRED_NAME_MAX, setPreferredName } from "@/lib/wallet/preferred-name";
import { getAvatarPhoto, photoFileToDataUrl, setAvatarPhoto } from "@/lib/wallet/mosaic";

const KIND_LABEL: Record<LinkedAccountSummary["kind"], string> = {
  email: "Email",
  google: "Google",
  passkey: "Passkey",
  wallet: "Wallet",
};

export function AccountSettings() {
  const { account, isEmbeddedWallet, linkedAccounts, linkError, linkStatus, linkAction, linkAccount, unlinkAccount, accountWallets, createAdditionalWallet, setActiveWallet } = useWallet();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [, setPhotoTick] = useState(0);
  const preferredName = usePreferredName(account ?? "");
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  // Mobile fallback: open this page inside the MetaMask app browser,
  // where its wallet is injected and linking cannot hang waiting for
  // a WalletConnect deep link that never arrives.
  const metamaskLink = useSyncExternalStore(
    () => () => {},
    () => metamaskDappDeepLink(window.location.href),
    () => null,
  );

  if (!account) {
    return (
      <div>
        <h2 className="text-[16px] font-semibold text-paper">Account settings</h2>
        <p className="mt-1.5 text-[12px] leading-6 text-mute">
          Sign in with email, Google or a passkey to manage the sign-in methods linked to your account wallet.
        </p>
      </div>
    );
  }
  if (!isEmbeddedWallet) {
    return (
      <div>
        <h2 className="text-[16px] font-semibold text-paper">Account settings</h2>
        <p className="mt-1.5 text-[12px] leading-6 text-mute">
          You are connected with an external wallet app, which has no PLUCO account sign-in methods to manage.
          Connect your email, Google or passkey account wallet to link or unlink sign-in methods, add a passkey,
          or manage linked wallets.
        </p>
      </div>
    );
  }

  const hasEmail = hasLinkedKind(linkedAccounts, "email");
  const hasGoogle = hasLinkedKind(linkedAccounts, "google");
  const hasPasskey = hasLinkedKind(linkedAccounts, "passkey");

  async function unlink(row: LinkedAccountSummary) {
    if (busyId) return;
    setConfirmId(null);
    setBusyId(row.kind + ":" + row.id);
    setNotice(null);
    setFailure(null);
    try {
      await unlinkAccount(row);
      setNotice(KIND_LABEL[row.kind] + " unlinked. Your wallet and assets are unchanged.");
    } catch (cause) {
      setFailure(cause instanceof Error ? cause.message : "Unlinking did not complete. Nothing changed.");
    } finally {
      setBusyId(null);
    }
  }

  async function createWallet() {
    if (busyId) return;
    setBusyId("create-wallet"); setNotice(null); setFailure(null);
    try {
      const address = await createAdditionalWallet();
      setNotice("New wallet created and active: " + address.slice(0, 8) + "…" + address.slice(-6) + ". It is empty — send funds to it before using it.");
    } catch (cause) {
      setFailure(cause instanceof Error ? cause.message : "Creating a wallet did not complete. Nothing changed.");
    } finally { setBusyId(null); }
  }
  async function switchWallet(address: string) {
    if (busyId) return;
    setBusyId("switch:" + address); setNotice(null); setFailure(null);
    try {
      await setActiveWallet(address);
      setNotice("Active wallet switched. Balances, minting and trading now use this wallet.");
    } catch (cause) {
      setFailure(cause instanceof Error ? cause.message : "Switching did not complete. Nothing changed.");
    } finally { setBusyId(null); }
  }
  async function removeWallet(address: string) {
    const row = linkedAccounts.find((r) => r.kind === "wallet" && r.id.toLowerCase() === address.toLowerCase());
    if (!row) { setFailure("That wallet is no longer linked. Nothing changed."); return; }
    await unlink(row);
  }

  const linkButton = "btn-secondary inline-flex min-h-11 items-center gap-1.5 text-[12px]";

  return (
    <div className="min-w-0">
      <h2 className="text-[16px] font-semibold text-paper">Account settings</h2>
      <p className="mt-1.5 text-[12px] leading-6 text-mute">
        Sign-in methods linked to this account. Any of them signs you back into the same wallet; linking another
        method never creates a new wallet.
      </p>

      <h3 className="mt-6 text-[14px] font-semibold text-paper">Preferred name</h3>
      <p className="mt-1.5 text-[12px] leading-6 text-mute">
        Shown on your account chip with your wallet count, instead of address letters.
        Your avatar stays your mosaic or uploaded photo.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          value={nameDraft ?? preferredName ?? ""}
          onChange={(event) => setNameDraft(event.target.value)}
          maxLength={PREFERRED_NAME_MAX}
          placeholder="Preferred name"
          aria-label="Preferred name"
          className="h-11 min-w-0 flex-1 rounded-full border border-line bg-ink px-4 text-[13px] text-paper outline-none placeholder:text-mute"
        />
        <button
          type="button"
          className="btn-secondary inline-flex min-h-11 items-center text-[12px]"
          onClick={() => {
            const saved = setPreferredName(account, nameDraft ?? preferredName ?? "");
            setNameDraft(null);
            setNotice(saved ? "Preferred name saved." : "Preferred name cleared.");
          }}
        >
          Save name
        </button>
      </div>

      <h3 className="mt-6 text-[14px] font-semibold text-paper">Your wallets</h3>
      <p className="mt-1.5 text-[12px] leading-6 text-mute">
        Add more wallets to this same account: create a new one, or link/import an existing
        MetaMask, Coinbase or WalletConnect wallet. To import a seed phrase, import it inside
        that wallet app first, then link it here — never paste a seed phrase or private key into PLUCO.
      </p>
      {accountWallets.length ? (
        <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-ink px-4">
          {accountWallets.map((wallet) => (
            <li key={wallet.address} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <span className="flex min-w-0 items-center gap-2.5">
                <WalletAvatar address={wallet.address} size={36} />
                <span className="min-w-0">
                <span className="block text-[12px] font-medium text-paper">
                  {wallet.label}{wallet.active ? " · Active" : ""}
                </span>
                <span className="block break-all text-[11.5px] leading-5 text-mute">{wallet.shortAddress}</span>
                {!wallet.canRemove && wallet.removeBlockedReason ? (
                  <span className="block text-[11px] leading-5 text-faint">{wallet.removeBlockedReason}</span>
                ) : null}
                </span>
              </span>
              <span className="flex min-w-0 flex-wrap items-center gap-2">
                <label className="btn-secondary inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-[12px]">
                  <ImagePlus size={13} aria-hidden="true" /> Upload photo
                  <input type="file" accept="image/*" className="sr-only" aria-label={"Upload profile photo for " + wallet.label}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (!file) return;
                      void photoFileToDataUrl(file).then((dataUrl) => {
                        if (setAvatarPhoto(wallet.address, dataUrl)) { setPhotoTick((n) => n + 1); setNotice("Profile photo saved. It replaces your mosaic everywhere your account shows."); }
                        else setFailure("Photo could not be saved on this device. Nothing changed.");
                      }).catch((cause) => setFailure(cause instanceof Error ? cause.message : "Photo could not be processed. Nothing changed."));
                    }} />
                </label>
                {getAvatarPhoto(wallet.address) ? (
                  <button type="button" aria-label={"Remove photo for " + wallet.label}
                    onClick={() => { setAvatarPhoto(wallet.address, null); setPhotoTick((n) => n + 1); setNotice("Photo removed. Your mosaic is back."); }}
                    className="btn-secondary inline-flex min-h-11 items-center gap-1.5 text-[12px]">
                    <Trash2 size={13} aria-hidden="true" /> Remove photo
                  </button>
) : null}
                {wallet.canSwitch && !wallet.active ? (
                  <button type="button" disabled={busyId !== null}
                    onClick={() => void switchWallet(wallet.address)}
                    className="btn-secondary inline-flex min-h-11 items-center gap-1.5 text-[12px] disabled:opacity-50">
                    {busyId === "switch:" + wallet.address ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : null}
                    Use this wallet
                  </button>
                ) : null}
                {wallet.canRemove && confirmId !== "wallet:" + wallet.address ? (
                  <button type="button" disabled={busyId !== null}
                    onClick={() => { setConfirmId("wallet:" + wallet.address); setNotice(null); setFailure(null); }}
                    className="btn-secondary inline-flex min-h-11 items-center text-[12px] disabled:opacity-50">
                    Remove
                  </button>
                ) : null}
                {wallet.canRemove && confirmId === "wallet:" + wallet.address ? (
                  <>
                    <span role="alert" className="text-[11.5px] leading-5 text-gold">
                      Remove from this account? Assets stay in the wallet app.
                    </span>
                    <button type="button" disabled={busyId !== null}
                      onClick={() => { setConfirmId(null); void removeWallet(wallet.address); }}
                      className="btn-secondary inline-flex min-h-11 items-center text-[12px] disabled:opacity-50">
                      Confirm remove
                    </button>
                    <button type="button" disabled={busyId !== null} onClick={() => setConfirmId(null)}
                      className="btn-secondary inline-flex min-h-11 items-center text-[12px] disabled:opacity-50">
                      Cancel
                    </button>
                  </>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="mt-3 text-[12px] leading-6 text-mute">Reading your wallets…</p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={linkButton} disabled={busyId !== null} onClick={() => void createWallet()}>
          {busyId === "create-wallet" ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <Plus size={13} aria-hidden="true" />}
          Create new wallet
        </button>
        <button type="button" className={linkButton + " disabled:opacity-50"}
          disabled={Boolean(linkStatus && !linkStatus.startsWith("Wallet linked"))}
          onClick={() => { setNotice(null); setFailure(null); linkAccount("wallet"); }}>
          {linkStatus && !linkStatus.startsWith("Wallet linked")
            ? <Loader2 size={13} className="animate-spin" aria-hidden="true" />
            : <Wallet size={13} aria-hidden="true" />}
          Link / import existing wallet
        </button>
        {metamaskLink ? (
          <a className={linkButton} href={metamaskLink}>
            <MetaMaskIcon size={14} /> Open in MetaMask app
          </a>
        ) : null}
      </div>
      {/* Link progress + the tap-to-open MetaMask action live directly
          under the button: on a phone, status rendered at the bottom
          of this panel is off-screen and the tap looks dead. */}
      {linkStatus ? <p role="status" className="mt-3 text-[12px] leading-5 text-body">{linkStatus}</p> : null}
      {linkAction ? (
        <a href={linkAction.href}
          className="btn mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 text-[13px] sm:w-auto">
          <MetaMaskIcon size={16} /> {linkAction.label}
        </a>
      ) : null}
      {linkError ? <p role="alert" className="mt-3 text-[12px] leading-5 text-gold">{linkError}</p> : null}

      {linkedAccounts.length ? (
        <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-ink px-4">
          {linkedAccounts.map((row) => (
            <li key={row.kind + ":" + row.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <span className="min-w-0">
                <span className="block text-[12px] font-medium text-paper">{KIND_LABEL[row.kind]}</span>
                <span className="block break-all text-[11.5px] leading-5 text-mute">{row.label}</span>
                {!row.canUnlink && row.unlinkBlockedReason ? (
                  <span className="block text-[11px] leading-5 text-faint">{row.unlinkBlockedReason}</span>
                ) : null}
              </span>
              {row.canUnlink && confirmId !== row.kind + ":" + row.id ? (
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => { setConfirmId(row.kind + ":" + row.id); setNotice(null); setFailure(null); }}
                  className="btn-secondary inline-flex min-h-11 items-center gap-1.5 text-[12px] disabled:opacity-50"
                >
                  Unlink
                </button>
              ) : null}
              {row.canUnlink && confirmId === row.kind + ":" + row.id ? (
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                  <span role="alert" className="text-[11.5px] leading-5 text-gold">
                    Unlink this {KIND_LABEL[row.kind].toLowerCase()}? You will no longer be able to sign in with it.
                  </span>
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => void unlink(row)}
                    className="btn-secondary inline-flex min-h-11 items-center gap-1.5 text-[12px] disabled:opacity-50"
                  >
                    {busyId === row.kind + ":" + row.id
                      ? <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                      : null}
                    Confirm unlink
                  </button>
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => setConfirmId(null)}
                    className="btn-secondary inline-flex min-h-11 items-center text-[12px] disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="mt-4 text-[12px] leading-6 text-mute">
          Reading linked sign-in methods…
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {!hasEmail ? (
          <button type="button" className={linkButton} onClick={() => linkAccount("email")}>
            <Mail size={13} aria-hidden="true" /> Link email
          </button>
        ) : null}
        {!hasGoogle ? (
          <button type="button" className={linkButton} onClick={() => linkAccount("google")}>
            <GoogleIcon size={14} /> Link Google
          </button>
        ) : null}
        <button type="button" className={linkButton} onClick={() => linkAccount("passkey")}>
          <Fingerprint size={13} aria-hidden="true" /> {hasPasskey ? "Add another passkey" : "Add a passkey"}
        </button>
      </div>
      <p className="mt-2 text-[11px] leading-5 text-faint">
        A passkey can be added here at any time, including after dismissing the prompt shown after sign-in.
        If a method is not enabled in the sign-in project settings, linking it will say so and nothing changes.
        Linking MetaMask on your phone opens the MetaMask app to approve the connection, then again to sign — keep it installed and unlocked, and come back to this tab after each approval.
      </p>

      {failure ? <p role="alert" className="mt-3 text-[12px] leading-5 text-gold">{failure}</p> : null}
      {notice ? <p role="status" className="mt-3 text-[12px] leading-5 text-body">{notice}</p> : null}
    </div>
  );
}
