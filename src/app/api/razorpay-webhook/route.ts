import { getProductById, type Product } from "@/data/products";
import { normalizeEmail } from "@/lib/checkout";
import { emailConfigured, sendDownloadEmail } from "@/lib/server/email";
import { ConfigError, isValidWebhookSignature, logRazorpayError, productIdsFromNotes, razorpay } from "@/lib/server/razorpay";
import { createDownloadToken } from "@/lib/server/token";
import { site } from "@/lib/site";

type Entity = { id?: string; order_id?: string; email?: string; notes?: unknown };
type WebhookEvent = {
  event?: string;
  payload?: { payment?: { entity?: Entity }; order?: { entity?: Entity } };
};

/** Orders already emailed by this instance. Resend's idempotency key covers retries across instances. */
const handled = new Set<string>();

const ok = () => Response.json({ ok: true });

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
