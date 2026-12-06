// Pure builder for a Meta Conversions API "Purchase" event. No secrets, no network, no app imports,
// so it can be tested on its own. The sender lives in meta-capi.ts.
import { createHash } from "node:crypto";

export type PurchaseInput = {
  /** Razorpay order id. Used as event_id, the same value the browser pixel sends as eventID, so Meta de-duplicates. */
  orderId: string;
  /** Unix seconds when the payment was captured. */
  eventTime: number;
  /** What Razorpay charged, in paise. */
  amountPaise: number;
  /** Product SKUs, e.g. ["guide-plus-pack"]. */
  productIds: string[];
  email?: string;
  /** 10-digit Indian mobile number, as collected at checkout. */
  phone?: string;
  /** Meta browser id cookies, if the buyer had the pixel. Sent as they are (not hashed). */
  fbp?: string;
  fbc?: string;
  clientIp?: string;
  clientUserAgent?: string;
  /** Page the purchase belongs to. */
  sourceUrl: string;
};

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/** Meta wants lowercase, trimmed email, then SHA-256. */
export const hashEmail = (email: string) => sha256(email.trim().toLowerCase());

/** Meta wants digits only, with country code and no leading zeros or plus, then SHA-256. Returns undefined if unusable. */
export function hashPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return undefined;
  return sha256(`91${digits.slice(-10)}`);
}

export function buildPurchaseEvent(input: PurchaseInput) {
  const phone = input.phone ? hashPhone(input.phone) : undefined;
  const userData: Record<string, unknown> = {
    ...(input.email ? { em: [hashEmail(input.email)] } : {}),
    ...(phone ? { ph: [phone] } : {}),
    ...(input.fbp ? { fbp: input.fbp } : {}),
    ...(input.fbc ? { fbc: input.fbc } : {}),
    ...(input.clientIp ? { client_ip_address: input.clientIp } : {}),
    ...(input.clientUserAgent ? { client_user_agent: input.clientUserAgent } : {}),
  };

  return {
    event_name: "Purchase",
    event_time: input.eventTime,
    event_id: input.orderId,
    action_source: "website",
    event_source_url: input.sourceUrl,
    user_data: userData,
    custom_data: {
      value: input.amountPaise / 100,
      currency: "INR",
      content_ids: input.productIds,
      content_type: "product",
      num_items: input.productIds.length,
    },
  };
}
