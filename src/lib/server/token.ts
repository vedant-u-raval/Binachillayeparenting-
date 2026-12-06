import "server-only";
import { createHmac } from "node:crypto";
import { getProductById } from "@/data/products";
import { safeEqual } from "./crypto";

const TTL_SECONDS = 7 * 24 * 60 * 60;

export type TokenKind = "purchase" | "email";

export type DownloadToken = {
  orderId: string;
  productIds: string[];
  /** Unix seconds. */
  expiresAt: number;
  /** "purchase" links come straight from checkout. "email" links are re-issued later (emailed or /get-my-downloads). */
  kind: TokenKind;
  /** Amount paid in paise, only on purchase links. */
  amount?: number;
};

type Wire = { o: string; p: string[]; e: number; k: "p" | "e"; a?: number };

function secret() {
  const value = process.env.DOWNLOAD_TOKEN_SECRET ?? "";
  if (value.length < 32) throw new Error("DOWNLOAD_TOKEN_SECRET is missing or shorter than 32 characters");
  return value;
}

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export function createDownloadToken(input: {
  orderId: string;
  productIds: string[];
  kind: TokenKind;
  amount?: number;
}) {
  const wire: Wire = {
    o: input.orderId,
    p: input.productIds,
    e: Math.floor(Date.now() / 1000) + TTL_SECONDS,
    k: input.kind === "purchase" ? "p" : "e",
    ...(input.amount !== undefined ? { a: input.amount } : {}),
  };
  const payload = Buffer.from(JSON.stringify(wire)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

/** Returns the token contents, or null if it is malformed, tampered with or expired. */
export function readDownloadToken(token: unknown): DownloadToken | null {
  if (typeof token !== "string" || token.length > 1024) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;
  if (!safeEqual(sign(payload), signature)) return null;

  let wire: Wire;
  try {
    wire = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (
    typeof wire?.o !== "string" ||
    !Array.isArray(wire.p) ||
    typeof wire.e !== "number" ||
    wire.e < Date.now() / 1000
  ) {
    return null;
  }
  const productIds = wire.p.filter((id): id is string => typeof id === "string" && Boolean(getProductById(id)));
  if (productIds.length === 0) return null;

  return {
    orderId: wire.o,
    productIds,
    expiresAt: wire.e,
    kind: wire.k === "p" ? "purchase" : "email",
    amount: typeof wire.a === "number" ? wire.a : undefined,
  };
}
