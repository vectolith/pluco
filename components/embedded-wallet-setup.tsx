"use client";

/**
 * Wallet setup for a signed-in account with no wallet yet.
 * Creates a wallet on the device, shows the seed phrase once for backup, stores it
 * encrypted, or restores one from a seed phrase the user already has.
 */

import { useState } from "react";
import { Check, Copy, Loader2, ShieldCheck } from "lucide-react";
import {
  addressForMnemonic,
  createWallet,
  encryptWallet,
  isValidMnemonic,
  saveWallet,
} from "@/lib/wallet/embedded-wallet";

type Step = "intro" | "backup" | "passphrase" | "restore" | "done" | "restored";

export function EmbeddedWalletSetup({ onDone }: { onDone?: (address: string) => void }) {
  const [step, setStep] = useState<Step>("intro");
  const [mnemonic, setMnemonic] = useState("");
  const [address, setAddress] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [confirm, setConfirm] = useState("");
  const [restorePhrase, setRestorePhrase] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  function start() {
    const wallet = createWallet();
    setMnemonic(wallet.mnemonic);
    setAddress(wallet.address);
    setError(null);
    setSaved(false);
    setStep("backup");
  }

  async function finish() {
    if (passphrase.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (passphrase !== confirm) {
      setError("The passphrases do not match.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const stored = await encryptWallet(mnemonic, passphrase);
      saveWallet(stored);
      setPassphrase("");
      setConfirm("");
      setStep("done");
      onDone?.(stored.address);
    } catch {
      setError("Could not save the wallet on this device.");
    } finally {
      setBusy(false);
    }
  }

  async function restore() {
    const phrase = restorePhrase.trim().toLowerCase().replace(/\s+/g, " ");
    if (phrase.split(" ").length !== 12) {
      setError("Enter all 12 words of your seed phrase.");
      return;
    }
    if (!isValidMnemonic(phrase)) {
      setError("That seed phrase is not valid.");
      return;
    }
    if (passphrase.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (passphrase !== confirm) {
      setError("The passphrases do not match.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      setAddress(addressForMnemonic(phrase));
      const stored = await encryptWallet(phrase, passphrase);
      saveWallet(stored);
      setRestorePhrase("");
      setPassphrase("");
      setConfirm("");
      setStep("restored");
      onDone?.(stored.address);
    } catch {
      setError("Could not restore that wallet.");
    } finally {
      setBusy(false);
    }
  }

  if (step === "intro") {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6">
        <p className="eyebrow">Your wallet</p>
        <h2 className="mt-3 text-[20px]">Get an address without setting up a wallet app</h2>
        <p className="mt-2 max-w-[460px] text-[13px] leading-6 text-body">
          pluco creates one for you, kept on this device and backed up with a seed phrase you write down. You can
          also connect an existing wallet at any time.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={start} className="btn text-[12px]">Create my wallet</button>
          <button type="button" onClick={() => { setError(null); setStep("restore"); }} className="btn btn-secondary text-[12px]">
            I already have a seed phrase
          </button>
        </div>
      </div>
    );
  }

  if (step === "backup") {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6">
        <p className="eyebrow">Backup</p>
        <h2 className="mt-3 text-[20px]">Write down these 12 words</h2>
        <p className="mt-2 max-w-[480px] text-[13px] leading-6 text-body">
          This is the only way to recover the wallet if you lose this device. It is shown once and never sent
          anywhere. Anyone with these words controls the wallet.
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {mnemonic.split(" ").map((word, index) => (
            <div key={index} className="rounded-lg border border-line bg-ink px-2 py-1.5 text-[12px] text-paper">
              <span className="mr-1.5 text-faint">{index + 1}.</span>{word}
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(mnemonic).then(() => setCopied(true)).catch(() => setCopied(false));
            }}
            className="btn btn-secondary inline-flex items-center gap-1.5 text-[12px]"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />} Copy
          </button>
          <span className="font-mono text-[12px] text-mute">{address}</span>
        </div>
        <label className="mt-4 flex items-center gap-2 text-[12.5px] text-body">
          <input type="checkbox" checked={saved} onChange={(event) => setSaved(event.target.checked)} />
          I have written down my seed phrase
        </label>
        <div className="mt-4">
          <button type="button" disabled={!saved} onClick={() => { setError(null); setStep("passphrase"); }} className="btn text-[12px] disabled:opacity-40">
            Continue
          </button>
        </div>
      </div>
    );
  }

  if (step === "passphrase") {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6">
        <p className="eyebrow">Lock</p>
        <h2 className="mt-3 text-[20px]">Choose a passphrase for this device</h2>
        <p className="mt-2 max-w-[460px] text-[13px] leading-6 text-body">
          It encrypts the wallet here. pluco does not know it and cannot reset it; your seed phrase still restores
          the wallet if you forget it.
        </p>
        <div className="mt-4 grid max-w-[360px] gap-2">
          <input
            type="password"
            value={passphrase}
            onChange={(event) => setPassphrase(event.target.value)}
            placeholder="Passphrase (8+ characters)"
            className="rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-paper"
          />
          <input
            type="password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            placeholder="Repeat passphrase"
            className="rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-paper"
          />
        </div>
        {error ? <p className="mt-3 text-[12.5px] text-gold">{error}</p> : null}
        <div className="mt-4">
          <button type="button" onClick={finish} disabled={busy} className="btn inline-flex items-center gap-2 text-[12px]">
            {busy ? <Loader2 size={13} className="animate-spin" /> : <ShieldCheck size={13} />} Save wallet
          </button>
        </div>
      </div>
    );
  }

  if (step === "restored") {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6">
        <p className="eyebrow">Restored</p>
        <h2 className="mt-3 text-[20px]">Wallet restored on this device</h2>
        <p className="mt-2 break-all font-mono text-[13px] text-paper">{address}</p>
      </div>
    );
  }

  if (step === "restore") {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6">
        <p className="eyebrow">Restore</p>
        <h2 className="mt-3 text-[20px]">Enter your 12-word seed phrase</h2>
        <textarea
          value={restorePhrase}
          onChange={(event) => setRestorePhrase(event.target.value)}
          rows={3}
          placeholder="twelve words separated by spaces"
          className="mt-4 w-full max-w-[480px] rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-paper"
        />
        <div className="mt-3 grid max-w-[360px] gap-2">
          <input
            type="password"
            value={passphrase}
            onChange={(event) => setPassphrase(event.target.value)}
            placeholder="New passphrase for this device (8+ characters)"
            className="rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-paper"
          />
          <input
            type="password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            placeholder="Repeat passphrase"
            className="rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-paper"
          />
        </div>
        {error ? <p className="mt-3 text-[12.5px] text-gold">{error}</p> : null}
        <div className="mt-4 flex gap-3">
          <button type="button" onClick={restore} disabled={busy} className="btn inline-flex items-center gap-2 text-[12px]">
            {busy ? <Loader2 size={13} className="animate-spin" /> : null} Restore wallet
          </button>
          <button type="button" onClick={() => { setError(null); setStep("intro"); }} className="btn btn-secondary text-[12px]">
            Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <p className="eyebrow">Wallet ready</p>
      <h2 className="mt-3 text-[20px]">Your wallet address</h2>
      <p className="mt-2 break-all font-mono text-[13px] text-paper">{address}</p>
      <p className="mt-3 max-w-[460px] text-[13px] leading-6 text-body">
        Send ETH or any major stablecoin on Base to this address to start minting or buying. Your seed phrase
        restores it on any device.
      </p>
    </div>
  );
}
