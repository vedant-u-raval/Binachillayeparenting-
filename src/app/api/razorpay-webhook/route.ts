import { after } from "next/server";
import { getProductById, type Product } from "@/data/products";
import { normalizeEmail, normalizePhone } from "@/lib/checkout";
import { emailConfigured, sendDownloadEmail } from "@/lib/server/email";
import { capiConfigured, sendPurchaseToMeta } from "@/lib/server/meta-capi";
import { ConfigError, isValidWebhookSignature, logRazorpayError, productIdsFromNotes, razorpay } from "@/lib/server/razorpay";
import { createDownloadToken } from "@/lib/server/token";
import { site } from "@/lib/site";

type Entity = {
  id?: string;
  order_id?: string;
  email?: string;
  contact?: string;
  amount?: number;
  created_at?: number;
  notes?: unknown;
};
type WebhookEvent = {
  event?: string;
  payload?: { payment?: { entity?: Entity }; order?: { entity?: Entity } };
};

/** Orders already emailed by this instance. Resend's idempotency key covers retries across instances. */
const handled = new Set<string>();
/** Orders already decided for Meta by this instance. Meta also de-duplicates on event_id (the order id). */
const metaDone = new Set<string>();

const ok = () => Response.json({ ok: true });

const text = (value: unknown) => (typeof value === "string" && value.length > 0 ? value : undefined);

/**
 * Sends the Purchase to Meta's Conversions API for a captured payment, but only if the buyer had not switched off the Meta
 * Pixel at checkout (the order notes carry that choice). Same event_name and event_id (the order id) as the
 * browser pixel, so Meta counts the sale once. Runs after the webhook has already answered, and never throws.
 */
async function reportPurchaseToMeta(orderId: string, payment: Entity | undefined, orderNotes: unknown) {
  try {
    if (!capiConfigured() || metaDone.has(orderId)) return;
    const notes = (orderNotes ?? (await razorpay().orders.fetch(orderId)).notes) as Record<string, unknown> | undefined;
    if (text(notes?.metaSent) === "1") {
      metaDone.add(orderId); // an earlier delivery (maybe on another instance) already got Meta's confirmation
      return;
    }
    if (text(notes?.adConsent) !== "1") {
      metaDone.add(orderId); // the buyer switched ads measurement off: send nothing about them
      return;
    }
    const productIds = productIdsFromNotes(notes);
    if (productIds.length === 0 || typeof payment?.amount !== "number" || payment.amount <= 0) return;

    const sent = await sendPurchaseToMeta({
      orderId,
      eventTime: typeof payment.created_at === "number" ? payment.created_at : Math.floor(Date.now() / 1000),
      amountPaise: payment.amount,
      productIds,
      email: normalizeEmail(notes?.email) ?? normalizeEmail(payment.email) ?? undefined,
      phone: normalizePhone(notes?.phone) ?? normalizePhone(payment.contact) ?? undefined,
      fbp: text(notes?.fbp),
      fbc: text(notes?.fbc),
      clientIp: text(notes?.ip),
      clientUserAgent: text(notes?.ua),
      sourceUrl: `${site.url}/thank-you`,
    });
    if (!sent) return; // already logged loudly by the sender; not marked, so a Razorpay retry can try again
    metaDone.add(orderId);
    try {
      // Durable "already sent" flag, shared by every instance. If this write fails, Meta still de-duplicates on event_id.
      await razorpay().orders.edit(orderId, { notes: { ...(notes as Record<string, string>), metaSent: "1" } });
    } catch (error) {
      logRazorpayError("webhook-meta-flag", error);
    }
  } catch (error) {
    logRazorpayError("webhook-meta", error);
  }
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";

  try {
    if (!signature || rawBody.length > 100_000 || !isValidWebhookSignature(rawBody, signature)) {
      return Response.json({ error: "Invalid signature" }, { status: 400 });
    }
  } catch (error) {
    if (error instanceof ConfigError) console.error(`[webhook] ${error.message}`);
    return Response.json({ error: "Not configured" }, { status: 503 });
  }

  let event: WebhookEvent;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }

  if (event.event !== "payment.captured" && event.event !== "order.paid") return ok();

  const payment = event.payload?.payment?.entity;
  const orderEntity = event.payload?.order?.entity;
  const orderId = orderEntity?.id ?? payment?.order_id;
  if (!orderId) return ok();

  // Independent of the email below: runs even if email is off, and never delays or fails this response.
  if (event.event === "payment.captured") after(() => reportPurchaseToMeta(orderId, payment, orderEntity?.notes));

  if (handled.has(orderId)) return ok();

  if (!emailConfigured()) {
    console.info(`[webhook] ${event.event} for an order received; email not configured, skipping`);
    handled.add(orderId);
    return ok();
  }

  try {
    const notes = orderEntity?.notes ?? (await razorpay().orders.fetch(orderId)).notes;
    const productIds = productIdsFromNotes(notes);
    const email = normalizeEmail(payment?.email) ?? normalizeEmail((notes as Record<string, unknown> | undefined)?.email);
    if (productIds.length === 0 || !email) {
      console.warn("[webhook] Paid order had no products or email in its notes; nothing to send");
      handled.add(orderId);
      return ok();
    }

    const token = createDownloadToken({ orderId, productIds, kind: "email" });
    const sent = await sendDownloadEmail({
      to: email,
      link: `${site.url}/thank-you?t=${encodeURIComponent(token)}`,
      products: productIds.map((id) => getProductById(id)).filter((p): p is Product => Boolean(p)),
      idempotencyKey: `download-email/${orderId}`,
    });
    if (!sent) return Response.json({ error: "Email failed" }, { status: 500 });

    handled.add(orderId);
    return ok();
  } catch (error) {
    logRazorpayError("webhook", error);
    return Response.json({ error: "Temporary failure" }, { status: 500 });
  }
}
