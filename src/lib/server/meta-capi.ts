import "server-only";
import { buildPurchaseEvent, type PurchaseInput } from "./meta-capi-event";

const DEFAULT_BASE = "https://graph.facebook.com";
const DEFAULT_VERSION = "v23.0";

const accessToken = () => process.env.META_CAPI_ACCESS_TOKEN?.trim() ?? "";
const pixelId = () => process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ?? "";

/** True when both the pixel id and a Conversions API access token are set. Without them nothing is sent. */
export const capiConfigured = () => Boolean(accessToken() && pixelId());

/**
 * Sends one Purchase to Meta's Conversions API. Returns true if Meta accepted it. Never throws, and never logs the
 * access token or the buyer's details. The token goes in a header, not the URL.
 *
 * Set META_CAPI_TEST_EVENT_CODE (from Events Manager > Test events) to see events in the Test events tab
 * without them counting towards reporting.
 */
export async function sendPurchaseToMeta(input: PurchaseInput, options: { baseUrl?: string } = {}) {
  if (!capiConfigured()) return false;
  const version = process.env.META_GRAPH_VERSION?.trim() || DEFAULT_VERSION;
  const testCode = process.env.META_CAPI_TEST_EVENT_CODE?.trim();
  const url = `${options.baseUrl ?? DEFAULT_BASE}/${version}/${pixelId()}/events`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken()}` },
      body: JSON.stringify({ data: [buildPurchaseEvent(input)], ...(testCode ? { test_event_code: testCode } : {}) }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: { code?: number; message?: string; fbtrace_id?: string } } | null;
      console.error("[meta-capi] Meta rejected the Purchase event", {
        status: res.status,
        code: body?.error?.code,
        message: body?.error?.message,
        trace: body?.error?.fbtrace_id,
      });
      return false;
    }
    return true;
  } catch (error) {
    console.error("[meta-capi] Could not reach Meta", { reason: error instanceof Error ? error.name : "unknown" });
    return false;
  }
}
