import "server-only";
import Razorpay from "razorpay";
import { getProductById } from "@/data/products";
import { hmacHex, safeEqual } from "./crypto";

export class ConfigError extends Error {}

let client: Razorpay | null = null;

export function razorpayKeyId() {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
  if (!keyId) throw new ConfigError("NEXT_PUBLIC_RAZORPAY_KEY_ID is not set");
  return keyId;
}

function keySecret() {
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!secret) throw new ConfigError("RAZORPAY_KEY_SECRET is not set");
  return secret;
}

export function razorpay() {
  client ??= new Razorpay({ key_id: razorpayKeyId(), key_secret: keySecret() });
  return client;
}

/** Checkout success signature: HMAC-SHA256 of "order_id|payment_id" with the key secret. */
export const isValidPaymentSignature = (orderId: string, paymentId: string, signature: string) =>
  safeEqual(hmacHex(keySecret(), `${orderId}|${paymentId}`), signature);

export function isValidWebhookSignature(rawBody: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!secret) throw new ConfigError("RAZORPAY_WEBHOOK_SECRET is not set");
  return safeEqual(hmacHex(secret, rawBody), signature);
}

/** Reads the product ids our own create-order route stored in the order notes. */
export function productIdsFromNotes(notes: unknown): string[] {
  const raw = notes && typeof notes === "object" ? (notes as Record<string, unknown>).productIds : undefined;
  if (typeof raw !== "string") return [];
  return [...new Set(raw.split(","))].filter((id) => Boolean(getProductById(id)));
}

/** Logs a Razorpay SDK error without request details or secrets. */
export function logRazorpayError(context: string, error: unknown) {
  if (error instanceof ConfigError) {
    console.error(`[${context}] ${error.message}`);
    return;
  }
  const e = error as { statusCode?: number; error?: { code?: string } };
  console.error(`[${context}] Razorpay request failed`, { status: e?.statusCode, code: e?.error?.code });
}
