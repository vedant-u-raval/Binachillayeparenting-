"use client";

import { useEffect } from "react";
import { trackPurchase } from "@/lib/pixel";

/**
 * Sends the Purchase pixel event once per order. Rendered on /thank-you only for a verified "purchase" token
 * (never for re-issued email links), so every prop here comes from the server-checked token, not the URL.
 * Behind the consent gate: the event waits until the pixel exists, and is never sent if the visitor declined.
 */
export function PurchaseEvent({
  orderId,
  amountPaise,
  productIds,
}: {
  orderId: string;
  amountPaise: number;
  productIds: string[];
}) {
  const skus = productIds.join(",");
  useEffect(() => {
    trackPurchase({ orderId, value: amountPaise / 100, contentIds: skus.split(",") });
  }, [orderId, amountPaise, skus]);
  return null;
}
