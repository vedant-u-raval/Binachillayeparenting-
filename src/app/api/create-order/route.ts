import { randomBytes } from "node:crypto";
import { getProductById } from "@/data/products";
import { normalizeEmail, normalizePhone } from "@/lib/checkout";
import { jsonError, readJsonObject } from "@/lib/server/http";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";
import { ConfigError, logRazorpayError, razorpay, razorpayKeyId } from "@/lib/server/razorpay";

export async function POST(request: Request) {
  if (!rateLimit(`order:${clientIp(request)}`, 20, 10 * 60_000)) {
    return jsonError(429, "Bahut saari koshishein ho gayi. Kuch minute baad try kijiye.");
  }

  const body = await readJsonObject(request);
  if (!body) return jsonError(400, "Details sahi nahi hain.");

  const email = normalizeEmail(body.email);
  const phone = normalizePhone(body.phone);
  if (!email) return jsonError(400, "Sahi email daaliye.");
  if (!phone) return jsonError(400, "10 digit ka sahi mobile number daaliye.");

  const rawIds = body.productIds;
  if (!Array.isArray(rawIds) || rawIds.length === 0 || rawIds.length > 5) return jsonError(400, "Product sahi nahi hai.");
  const ids = [...new Set(rawIds)];
  const items = ids.map((id) => (typeof id === "string" ? getProductById(id) : undefined));
  if (items.some((p) => !p || p.status !== "live" || p.price === null || p.price <= 0)) {
    return jsonError(400, "Product sahi nahi hai.");
  }
  const products = items as NonNullable<(typeof items)[number]>[];
  const amount = products.reduce((sum, p) => sum + Math.round(p.price! * 100), 0);
  const productIds = products.map((p) => p.id);

  // Only a buyer who agreed to the Meta Pixel can later be reported to Meta's Conversions API. If they didn't,
  // the order records "0" and nothing about them is ever sent to Meta. The ids are cleaned before they are stored.
  const adConsent = body.adConsent === true;
  const tracking: Record<string, string> = { adConsent: adConsent ? "1" : "0" };
  if (adConsent) {
    const fbp = typeof body.fbp === "string" && /^fb\.\d\.\d{10,13}\.\d{4,20}$/.test(body.fbp) ? body.fbp : undefined;
    const fbc = typeof body.fbc === "string" && /^fb\.\d\.\d{10,13}\.[\w-]{1,200}$/.test(body.fbc) ? body.fbc : undefined;
    const ip = clientIp(request);
    const ua = request.headers.get("user-agent")?.slice(0, 250);
    if (fbp) tracking.fbp = fbp;
    if (fbc) tracking.fbc = fbc;
    if (ip !== "unknown") tracking.ip = ip;
    if (ua) tracking.ua = ua;
  }

  try {
    const keyId = razorpayKeyId();
    const order = await razorpay().orders.create({
      amount,
      currency: "INR",
      receipt: `bcp_${Date.now().toString(36)}_${randomBytes(4).toString("hex")}`,
      notes: { productIds: productIds.join(","), email, phone, ...tracking },
    });
    return Response.json(
      { orderId: order.id, amount: Number(order.amount), currency: "INR", keyId },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    logRazorpayError("create-order", error);
    return jsonError(error instanceof ConfigError ? 503 : 502, "Payment abhi shuru nahi ho paaya. Thodi der baad try kijiye.");
  }
}
