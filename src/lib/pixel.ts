import { trackingAllowed } from "./consent";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

/** The only four events this site sends. Nothing else is tracked. */
export type PixelEvent = "PageView" | "ViewContent" | "InitiateCheckout" | "Purchase";
type Params = Record<string, string | number | string[]>;

export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ?? "";
export const pixelEnabled = PIXEL_ID.length > 0;

type Pending = { event: PixelEvent; params: Params; eventId: string };
const pending: Pending[] = [];
const firedPurchases = new Set<string>();

/** A fresh UUID per event. Sent as `eventID` so a later Conversions API call can be de-duplicated against it. */
export function newEventId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const hex = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  return `${hex(8)}-${hex(4)}-4${hex(3)}-${(8 + Math.floor(Math.random() * 4)).toString(16)}${hex(3)}-${hex(12)}`;
}

/** Creates the fbq queue stub and initialises the pixel. Call only while tracking is not opted out. */
export function initPixel() {
  if (!pixelEnabled || typeof window === "undefined" || window.fbq || !trackingAllowed()) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  window.fbq = fbq;
  if (!window._fbq) window._fbq = fbq;

  fbq("init", PIXEL_ID);
  fbq("track", "PageView", {}, { eventID: newEventId() });
  while (pending.length) {
    const { event, params, eventId } = pending.shift()!;
    fbq("track", event, params, { eventID: eventId });
  }
}

/**
 * Called when the visitor flips "Ads measurement" on the privacy page, so it works without a reload. Our own
 * track() calls stop on their own (they check the live state); this also tells Meta's script to stop (revoke) or
 * resume (grant), and drops anything still waiting to be sent.
 */
export function setPixelAllowed(allowed: boolean) {
  if (typeof window === "undefined") return;
  if (!allowed) pending.length = 0;
  window.fbq?.("consent", allowed ? "grant" : "revoke");
}

/**
 * Sends one standard event with its own eventID. Does nothing at all if the visitor opted out. Before the pixel
 * script is up, events wait in memory and are flushed by initPixel.
 */
export function track(event: PixelEvent, params: Params = {}, eventId: string = newEventId()) {
  if (!pixelEnabled || typeof window === "undefined" || !trackingAllowed()) return;
  if (window.fbq) window.fbq("track", event, params, { eventID: eventId });
  else pending.push({ event, params, eventId });
}

/** ViewContent payload for one product. Price-less (coming soon) products send no value. */
export function viewContentParams(p: { id: string; name: string; price: number | null }): Params {
  return {
    content_ids: [p.id],
    content_type: "product",
    content_name: p.name,
    ...(p.price !== null ? { value: p.price, currency: "INR" } : {}),
  };
}

/** True the first time a key is seen in this browser, false after. Falls back to sessionStorage, then to "first". */
function firstTime(key: string) {
  for (const store of [() => window.localStorage, () => window.sessionStorage]) {
    try {
      const s = store();
      if (s.getItem(key)) return false;
      s.setItem(key, "1");
      return true;
    } catch {}
  }
  return true;
}

/**
 * The one place a Purchase is sent: the /thank-you page, from the server-verified download token. `value` is the
 * amount Razorpay charged (the token's paise / 100), never a constant. The order id is the `eventID`, so the
 * server-side (Conversions API) event for the same order is de-duplicated by Meta.
 *
 * Fires once per order id: the in-memory set stops React strict-mode's double effect, and the stored flag stops a
 * refresh, a second tab or a revisit. Returns true only when it sent (or queued) the event.
 */
export function trackPurchase({ orderId, value, contentIds }: { orderId: string; value: number; contentIds: string[] }) {
  if (!trackingAllowed()) return false; // opted out: do not even spend the once-per-order flag
  if (firedPurchases.has(orderId)) return false;
  firedPurchases.add(orderId);
  if (!firstTime(`bcp-purchase-${orderId}`)) return false;
  track(
    "Purchase",
    { content_ids: contentIds, content_type: "product", value, currency: "INR", num_items: contentIds.length },
    orderId,
  );
  return true;
}
