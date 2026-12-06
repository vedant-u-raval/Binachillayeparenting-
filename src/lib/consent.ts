export type Consent = "granted" | "denied" | "undecided" | "unknown";

const KEY = "bcp-tracking-consent";
const listeners = new Set<() => void>();
let memory: "granted" | "denied" | null = null;

export function getConsent(): Consent {
  try {
    const value = window.localStorage.getItem(KEY);
    if (value === "granted" || value === "denied") return value;
  } catch {}
  return memory ?? "undecided";
}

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
