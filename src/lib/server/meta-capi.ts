import "server-only";
import { buildPurchaseEvent, type PurchaseInput } from "./meta-capi-event";

const DEFAULT_BASE = "https://graph.facebook.com";
const DEFAULT_VERSION = "v23.0";

const accessToken = () => process.env.META_CAPI_ACCESS_TOKEN?.trim() ?? "";
const pixelId = () => process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ?? "";

/** True when both the pixel id and a Conversions API access token are set. Without them nothing is sent. */
export const capiConfigured = () => Boolean(accessToken() && pixelId());

/**
 * Sends one Purchase to Meta's Conversions API. Returns true only if Meta answers 2xx with events_received === 1.
 * Never throws, and never logs the access token or the buyer's details. The token goes in an Authorization header
 * (Meta accepts that in place of an access_token field) so it can't end up in a URL or a log line.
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
    const body = (await res.json().catch(() => null)) as {
      events_received?: number;
      messages?: string[];
      fbtrace_id?: string;
      error?: { code?: number; message?: string; fbtrace_id?: string };
    } | null;

    // Success means HTTP 2xx AND Meta says it received exactly the one event we sent. Anything else is loud.
    if (res.ok && body?.events_received === 1) {
      console.info("[meta-capi] Purchase accepted", {
        order: input.orderId,
        eventsReceived: body.events_received,
        trace: body.fbtrace_id,
      });
      return true;
    }
    console.error("[meta-capi] FAILED: Purchase was not accepted by Meta", {
      order: input.orderId,
      status: res.status,
      eventsReceived: body?.events_received ?? null,
      messages: body?.messages,
      code: body?.error?.code,
      message: body?.error?.message,
      trace: body?.fbtrace_id ?? body?.error?.fbtrace_id,
    });
    return false;
  } catch (error) {
    console.error("[meta-capi] Could not reach Meta", { reason: error instanceof Error ? error.name : "unknown" });
    return false;
  }
}
