import { jsonError, readJsonObject } from "@/lib/server/http";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";
import { isValidPaymentSignature, logRazorpayError, productIdsFromNotes, razorpay } from "@/lib/server/razorpay";
import { createDownloadToken } from "@/lib/server/token";

const ID = /^[A-Za-z0-9_]{6,64}$/;

export async function POST(request: Request) {
  if (!rateLimit(`verify:${clientIp(request)}`, 30, 10 * 60_000)) return jsonError(429);

  const body = await readJsonObject(request);
  const orderId = body?.razorpay_order_id;
  const paymentId = body?.razorpay_payment_id;
  const signature = body?.razorpay_signature;
  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    typeof signature !== "string" ||
    !orderId.startsWith("order_") ||
    !paymentId.startsWith("pay_") ||
    !ID.test(orderId) ||
    !ID.test(paymentId) ||
    !/^[a-f0-9]{64}$/.test(signature)
  ) {
    return jsonError(400, "Payment verify nahi ho paaya.");
  }

  try {
    if (!isValidPaymentSignature(orderId, paymentId, signature)) {
      return jsonError(400, "Payment verify nahi ho paaya.");
    }
    const order = await razorpay().orders.fetch(orderId);
    const productIds = productIdsFromNotes(order.notes);
    if (productIds.length === 0) return jsonError(400, "Payment verify nahi ho paaya.");

    const amountPaise = Number(order.amount);
    const token = createDownloadToken({ orderId, productIds, kind: "purchase", amount: amountPaise });
    return Response.json(
      {
        redirect: `/thank-you?t=${encodeURIComponent(token)}`,
        // What Razorpay actually charged (rupees) and what was bought. The browser reports these in the
        // Purchase pixel, so the event value is never a constant.
        amount: amountPaise / 100,
        productIds,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    logRazorpayError("verify-payment", error);
    return jsonError(502);
  }
}
