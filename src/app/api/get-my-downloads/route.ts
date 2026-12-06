import { after } from "next/server";
import { getProductById, type Product } from "@/data/products";
import { normalizeEmail } from "@/lib/checkout";
import { emailConfigured, sendDownloadEmail } from "@/lib/server/email";
import { jsonError, readJsonObject } from "@/lib/server/http";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";
import { logRazorpayError, productIdsFromNotes, razorpay } from "@/lib/server/razorpay";
import { createDownloadToken } from "@/lib/server/token";
import { site } from "@/lib/site";

const LOOKBACK_DAYS = 90;
const PAGE_SIZE = 100;
const MAX_PAGES = 10;
const MAX_ORDERS = 10;

async function findPaidOrders(email: string) {
  const to = Math.floor(Date.now() / 1000);
  const from = to - LOOKBACK_DAYS * 24 * 60 * 60;
  const orderIds: string[] = [];
  for (let page = 0; page < MAX_PAGES && orderIds.length < MAX_ORDERS; page++) {
    const { items } = await razorpay().payments.all({ from, to, count: PAGE_SIZE, skip: page * PAGE_SIZE });
    for (const payment of items) {
      if (
        payment.status === "captured" &&
        payment.order_id &&
        normalizeEmail(payment.email) === email &&
        !orderIds.includes(payment.order_id)
      ) {
        orderIds.push(payment.order_id);
      }
    }
    if (items.length < PAGE_SIZE) break;
  }
  return orderIds.slice(0, MAX_ORDERS);
}

async function emailFreshLink(email: string) {
  if (!emailConfigured()) {
    console.info("[get-my-downloads] Email not configured, skipping lookup");
    return;
  }
  try {
    const orderIds = await findPaidOrders(email);
    if (orderIds.length === 0) return;

    const productIds = new Set<string>();
    for (const orderId of orderIds) {
      const order = await razorpay().orders.fetch(orderId);
      productIdsFromNotes(order.notes).forEach((id) => productIds.add(id));
    }
    if (productIds.size === 0) return;

    const ids = [...productIds];
    const token = createDownloadToken({ orderId: orderIds[0], productIds: ids, kind: "email" });
    await sendDownloadEmail({
      to: email,
      link: `${site.url}/thank-you?t=${encodeURIComponent(token)}`,
      products: ids.map((id) => getProductById(id)).filter((p): p is Product => Boolean(p)),
    });
  } catch (error) {
    logRazorpayError("get-my-downloads", error);
  }
}

export async function POST(request: Request) {
  const body = await readJsonObject(request, 1024);
  const email = normalizeEmail(body?.email);
  if (!email) return jsonError(400, "Sahi email daaliye.");

  if (!rateLimit(`resend-ip:${clientIp(request)}`, 5, 15 * 60_000) || !rateLimit(`resend-email:${email}`, 3, 60 * 60_000)) {
    return jsonError(429, "Bahut saari requests ho gayi. Thodi der baad try kijiye.");
  }

  // The lookup runs after the response so the reply looks the same whether or not the email has a purchase.
  after(() => emailFreshLink(email));
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
