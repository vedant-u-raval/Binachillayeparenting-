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

export type PixelEvent = "PageView" | "ViewContent" | "InitiateCheckout" | "Purchase";
type Params = Record<string, string | number | string[]>;

export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ?? "";
export const pixelEnabled = PIXEL_ID.length > 0;

const pending: [PixelEvent, Params | undefined][] = [];
const firedOnce = new Set<string>();

/** Creates the fbq queue stub and initialises the pixel. Call only after consent. */
export function initPixel() {
  if (!pixelEnabled || typeof window === "undefined" || window.fbq) return;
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
  fbq("track", "PageView");
  while (pending.length) {
    const [event, params] = pending.shift()!;
    fbq("track", event, params);
  }
}

export function track(event: PixelEvent, params?: Params) {
  if (!pixelEnabled || typeof window === "undefined") return;
  if (window.fbq) window.fbq("track", event, params);
  else pending.push([event, params]);
}

/** Fires an event at most once per page load, even if React runs effects twice. */
export function trackOnce(key: string, event: PixelEvent, params?: Params) {
  if (firedOnce.has(key)) return;
  firedOnce.add(key);
  track(event, params);
}

export const productParams = (p: { id: string; name: string; price: number | null }) => ({
  content_ids: [p.id],
  content_name: p.name,
  content_type: "product",
  value: p.price ?? 0,
  currency: "INR",
});
