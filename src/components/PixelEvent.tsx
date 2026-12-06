"use client";

import { useEffect } from "react";
import { getProduct } from "@/data/products";
import { productParams, trackOnce, type PixelEvent as EventName } from "@/lib/pixel";

/** Fires one product-scoped Pixel event per page load. Renders nothing. */
export function PixelEvent({ event, slug }: { event: Extract<EventName, "ViewContent" | "Purchase">; slug: string }) {
  useEffect(() => {
    const product = getProduct(slug);
    if (product) trackOnce(`${event}:${slug}`, event, productParams(product));
  }, [event, slug]);
  return null;
}
