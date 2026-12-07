/**
 * Ads measurement (Meta Pixel) is ON by default. The one thing that turns it off is the exact string "denied" in
 * localStorage "bcp-tracking-consent". A missing key, "granted", or anything else means tracking is on.
 * The privacy page writes this key. The first-visit notice never does: it is a notice, not a gate.
 */
export type Consent = "granted" | "denied" | "unknown";

const KEY = "bcp-tracking-consent";
const NOTICE_KEY = "bcp-notice-seen";
const listeners = new Set<() => void>();
/** Used only when localStorage is unavailable (private mode): remembers the choice for this tab. */
let memory: "granted" | "denied" | null = null;
let noticeMemory = false;

/** The stored string, null if the key is absent, or undefined if localStorage itself is unavailable. */
function read(key: string): string | null | undefined {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return undefined;
  }
}

/**
 * Current state. Anything other than the string "denied" is on, and an absent key is on. The in-tab memory is
 * consulted only when localStorage is unavailable (private mode), never to override a working, empty store.
 */
export function getConsent(): "granted" | "denied" {
  const stored = read(KEY);
  if (stored === undefined) return memory ?? "granted";
  return stored === "denied" ? "denied" : "granted";
}

/** Plain boolean for code outside React (pixel.ts, checkout). Safe on the server: tracking is never "on" there. */
export const trackingAllowed = () => typeof window !== "undefined" && getConsent() === "granted";

/** Server render has no localStorage, so React gets "unknown" until it hydrates. */
export const getServerConsent = (): Consent => "unknown";

export function setConsent(value: "granted" | "denied") {
  memory = value;
  try {
    window.localStorage.setItem(KEY, value);
  } catch {}
  listeners.forEach((listener) => listener());
}

export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/**
 * The first-visit notice shows only when the visitor has never made a choice (no consent key, so not someone who
 * answered the old banner) and has not dismissed it. Dismissing writes only NOTICE_KEY, never the consent key.
 */
export function getNoticeVisible(): boolean {
  if (typeof window === "undefined") return false;
  const consent = read(KEY);
  const seen = read(NOTICE_KEY);
  if (consent === undefined || seen === undefined) return memory === null && !noticeMemory; // no storage: this tab only
  return consent === null && seen === null;
}

export function dismissNotice() {
  noticeMemory = true;
  try {
    window.localStorage.setItem(NOTICE_KEY, "1");
  } catch {}
  listeners.forEach((listener) => listener());
}
