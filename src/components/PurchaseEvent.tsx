"use client";

import { useEffect } from "react";
import { track } from "@/lib/pixel";

const firedThisLoad = new Set<string>();

/** Fires the Purchase pixel once per order per browser session. Renders nothing. */
export function PurchaseEvent({ orderId, value, contentIds }: { orderId: string; value: number; contentIds: string[] }) {
  useEffect(() => {
    const key = `bcp-purchase-${orderId}`;
    if (firedThisLoad.has(key)) return;
    firedThisLoad.add(key);
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {}
    track("Purchase", {
      value,
      currency: "INR",
      content_ids: contentIds,
      content_type: "product",
      num_items: contentIds.length,
    });
  }, [orderId, value, contentIds]);
  return null;
}
