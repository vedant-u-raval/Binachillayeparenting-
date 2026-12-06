"use client";

import { useEffect, useRef } from "react";
import { getProduct, liveProducts } from "@/data/products";
import { track, viewContentParams } from "@/lib/pixel";

/**
 * Sends one ViewContent when a product page is viewed. Renders nothing.
 * The ref makes React's strict-mode double effect a no-op, while moving to a different product (or coming
 * back to a page later, which remounts it) counts as a new view.
 */
export function PixelEvent({ slug }: { slug: string }) {
  const sent = useRef<string | null>(null);
  useEffect(() => {
    if (sent.current === slug) return;
    sent.current = slug;
    const product = getProduct(slug);
    if (product) track("ViewContent", viewContentParams(product));
  }, [slug]);
  return null;
}

/** ViewContent for the /products listing: every product on sale, with the lowest price as its value. */
export function ProductsListEvent() {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    const prices = liveProducts.map((p) => p.price).filter((price): price is number => price !== null);
    track("ViewContent", {
      content_ids: liveProducts.map((p) => p.id),
      content_type: "product",
      content_name: "All products",
      ...(prices.length ? { value: Math.min(...prices), currency: "INR" } : {}),
    });
  }, []);
  return null;
}
