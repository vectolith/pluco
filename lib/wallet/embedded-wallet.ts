/**
 * Embedded wallet for accounts with no wallet yet.
 *
 * Generates a 12-word wallet on the device, keeps it encrypted at rest, and lets the user
 * back it up (seed phrase shown once) or restore it on another device.
 * Nothing here talks to a server: the mnemonic and key never leave the browser.
 */

import { HDNodeWallet, Wallet, Mnemonic, getAddress } from "ethers";

const STORAGE_KEY = "pluco.wallet.v1";
const PBKDF2_ITERATIONS = 210_000;

export type StoredWallet = {
  address: string;
  /** base64 salt for PBKDF2 */
  salt: string;
  /** base64 iv for AES-GCM */
  iv: string;
  /** base64 ciphertext holding the mnemonic words joined by spaces */
  ciphertext: string;
};

export type NewWallet = {
  address: string;
  mnemonic: string;
};

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function fromBase64(text: string): Uint8Array {
  const binary = atob(text);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

function bytes(value: Uint8Array): ArrayBuffer {
  const copy = new ArrayBuffer(value.byteLength);
  new Uint8Array(copy).set(value);
  return copy;
}

async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey("raw", bytes(new TextEncoder().encode(passphrase)), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: bytes(salt), iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

/** Create a fresh wallet. The mnemonic is shown to the user once, as their backup. */
export function createWallet(): NewWallet {
  const wallet = Wallet.createRandom();
  if (!wallet.mnemonic) throw new Error("wallet has no mnemonic");
  return { address: wallet.address, mnemonic: wallet.mnemonic.phrase };
}

export function isValidMnemonic(phrase: string): boolean {
  try {
    Mnemonic.fromPhrase(phrase.trim());
    return true;
  } catch {
    return false;
  }
}

/** Address for a seed phrase, so a restore can show where funds went. */
export function addressForMnemonic(phrase: string): string {
  return HDNodeWallet.fromPhrase(phrase.trim()).address;
}

export async function encryptWallet(mnemonic: string, passphrase: string): Promise<StoredWallet> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv: bytes(iv) }, key, bytes(new TextEncoder().encode(mnemonic)));
  return {
    address: getAddress(addressForMnemonic(mnemonic)),
    salt: toBase64(salt),
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(ciphertext)),
  };
}

export async function decryptWallet(stored: StoredWallet, passphrase: string): Promise<string> {
  const key = await deriveKey(passphrase, fromBase64(stored.salt));
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(fromBase64(stored.iv)) }, key, bytes(fromBase64(stored.ciphertext)));
  return new TextDecoder().decode(plain);
}

/** Tell the rest of the app the device wallet changed (created, restored, removed). */
function announceChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("pluco-wallet-changed"));
}

/** Save the encrypted wallet on this device. */
export function saveWallet(stored: StoredWallet): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  try {
    window.localStorage.removeItem("pluco.embedded.detached");
  } catch {
    // Detached flag is optional.
  }
  announceChange();
}

export function loadWallet(): StoredWallet | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredWallet;
  } catch {
    return null;
  }
}

export function hasWallet(): boolean {
  return loadWallet() !== null;
}

export function forgetWallet(): void {
  localStorage.removeItem(STORAGE_KEY);
  try {
    window.localStorage.removeItem("pluco.embedded.detached");
  } catch {
    // Detached flag is optional.
  }
  announceChange();
}

/** The decrypted wallet, for signing once the user has unlocked it. */
export async function walletFrom(stored: StoredWallet, passphrase: string): Promise<HDNodeWallet> {
  const mnemonic = await decryptWallet(stored, passphrase);
  return HDNodeWallet.fromPhrase(mnemonic);
}
