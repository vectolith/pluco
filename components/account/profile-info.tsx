"use client";

/**
 * Update profile info — separate from Account settings. This is the
 * public-facing identity only: preferred name + profile photo (which
 * replaces the permanent mosaic). Sign-in methods and wallets live in
 * Account settings, not here.
 */

import { useState } from "react";
import { Check, ImagePlus, Trash2 } from "lucide-react";
import { useWallet } from "@/components/account/wallet-provider";
import { AccountChip, WalletAvatar, usePreferredName } from "@/components/account/wallet-avatar";
import { PREFERRED_NAME_MAX, getPreferredName, setPreferredName } from "@/lib/wallet/preferred-name";
import { getAvatarPhoto, photoFileToDataUrl, setAvatarPhoto } from "@/lib/wallet/mosaic";

export function ProfileInfo() {
  const { account, isEmbeddedWallet, accountWallets } = useWallet();
  const preferredName = usePreferredName(account ?? "");
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [, setPhotoTick] = useState(0);

  if (!account || !isEmbeddedWallet) {
    return (
      <div>
        <h2 className="text-[16px] font-semibold text-paper">Update profile info</h2>
        <p className="mt-1.5 text-[12px] leading-6 text-mute">
          Sign in with email, Google or a passkey to set your preferred name and profile photo.
        </p>
      </div>
    );
  }

  const walletsCount = accountWallets.length || undefined;
  const hasPhoto = Boolean(getAvatarPhoto(account));

  function saveName() {
    const saved = setPreferredName(account!, nameDraft ?? preferredName ?? "");
    // Verify it actually persisted — never claim saved on a blocked write.
    const readBack = getPreferredName(account!);
    if (readBack !== saved) {
      setStatus({ ok: false, text: "Name could not be saved on this device. Nothing changed — check browser storage is allowed and try again." });
      return;
    }
    setNameDraft(null);
    setStatus({
      ok: true,
      text: saved
        ? "Saved. Your chip now shows “" + saved + "”" + (walletsCount ? " · " + walletsCount + (walletsCount === 1 ? " wallet" : " wallets") : "") + "."
        : "Name cleared. Your chip shows your short address again.",
    });
  }

  return (
    <div className="min-w-0">
      <h2 className="text-[16px] font-semibold text-paper">Update profile info</h2>
      <p className="mt-1.5 text-[12px] leading-6 text-mute">
        Your public identity on PLUCO: preferred name and profile photo, shown on your
        account chip and portfolio. Sign-in methods and wallets are in Account settings below.
      </p>

      <div className="mt-4 flex items-center gap-3">
        <WalletAvatar address={account} size={48} />
        <div className="min-w-0">
          <AccountChip address={account} walletsCount={walletsCount} />
          <p className="mt-1.5 text-[11px] leading-5 text-faint">Live preview — this is your chip everywhere.</p>
        </div>
      </div>

      <h3 className="mt-6 text-[14px] font-semibold text-paper">Preferred name</h3>
      <form
        className="mt-3 flex flex-wrap items-center gap-2"
        onSubmit={(event) => { event.preventDefault(); saveName(); }}
      >
        <input
          value={nameDraft ?? preferredName ?? ""}
          onChange={(event) => { setNameDraft(event.target.value); setStatus(null); }}
          maxLength={PREFERRED_NAME_MAX}
          placeholder="Preferred name"
          aria-label="Preferred name"
          className="h-11 min-w-0 flex-1 rounded-full border border-line bg-ink px-4 text-[13px] text-paper outline-none placeholder:text-mute"
        />
        <button type="submit" className="btn inline-flex min-h-11 items-center gap-1.5 text-[12px]">
          <Check size={13} aria-hidden="true" /> Save name
        </button>
      </form>
      {status ? (
        <p role={status.ok ? "status" : "alert"} className={"mt-2.5 text-[12px] leading-5 " + (status.ok ? "text-body" : "text-gold")}>
          {status.text}
        </p>
      ) : preferredName ? (
        <p role="status" className="mt-2.5 text-[12px] leading-5 text-mute">Saved name: {preferredName}</p>
      ) : null}

      <h3 className="mt-6 text-[14px] font-semibold text-paper">Profile photo</h3>
      <p className="mt-1.5 text-[12px] leading-6 text-mute">
        Replaces your mosaic, fitted into the circle. Remove it and your permanent mosaic returns.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <label className="btn-secondary inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-[12px]">
          <ImagePlus size={13} aria-hidden="true" /> Upload photo
          <input type="file" accept="image/*" className="sr-only" aria-label="Upload profile photo"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              void photoFileToDataUrl(file).then((dataUrl) => {
                if (setAvatarPhoto(account, dataUrl)) { setPhotoTick((n) => n + 1); setStatus({ ok: true, text: "Profile photo saved. It replaces your mosaic everywhere your account shows." }); }
                else setStatus({ ok: false, text: "Photo could not be saved on this device. Nothing changed." });
              }).catch((cause) => setStatus({ ok: false, text: cause instanceof Error ? cause.message : "Photo could not be processed. Nothing changed." }));
            }} />
        </label>
        {hasPhoto ? (
          <button type="button"
            onClick={() => { setAvatarPhoto(account, null); setPhotoTick((n) => n + 1); setStatus({ ok: true, text: "Photo removed. Your mosaic is back." }); }}
            className="btn-secondary inline-flex min-h-11 items-center gap-1.5 text-[12px]">
            <Trash2 size={13} aria-hidden="true" /> Remove photo
          </button>
        ) : null}
      </div>
    </div>
  );
}
