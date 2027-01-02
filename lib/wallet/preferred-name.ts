/**
 * Preferred display name for an account, chosen by its owner and
 * persisted per address on this device (same pattern as the mosaic
 * seed / avatar photo). The account chip shows this name instead of
 * raw address letters; clearing it falls back to the short address.
 */

export const PREFERRED_NAME_EVENT = "pluco:preferred-name";
export const PREFERRED_NAME_MAX = 32;

function key(address: string): string {
  return "pluco:preferred-name:" + address.trim().toLowerCase();
}

export function cleanPreferredName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.replace(/\s+/g, " ").trim().slice(0, PREFERRED_NAME_MAX).trim();
  return name || null;
}

export function getPreferredName(address: string): string | null {
  if (!address) return null;
  try {
    return cleanPreferredName(window.localStorage.getItem(key(address)));
  } catch {
    return null;
  }
}

export function setPreferredName(address: string, value: string | null): string | null {
  const name = cleanPreferredName(value);
  try {
    if (name) window.localStorage.setItem(key(address), name);
    else window.localStorage.removeItem(key(address));
  } catch { /* session-only choice */ }
  try {
    window.dispatchEvent(new CustomEvent(PREFERRED_NAME_EVENT, {
      detail: { address: address.trim().toLowerCase() },
    }));
  } catch { /* non-browser */ }
  return name;
}
