"use client";

import { useEffect, useState } from "react";
import { formatPrice, getProduct } from "@/data/products";
import { BuyButton } from "./BuyButton";

/** Mobile-only bar that appears once the element with `afterId` has scrolled out of view. */
export function StickyBuyBar({ slug, afterId }: { slug: string; afterId: string }) {
  const [show, setShow] = useState(false);
  const product = getProduct(slug);

  useEffect(() => {
    const target = document.getElementById(afterId);
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      setShow(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [afterId]);

  if (!product || product.status !== "live" || !show) return null;

  return (
    <div className="animate-bar-up fixed inset-x-0 bottom-0 z-40 border-t border-navy-line bg-navy/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm text-mist">{product.name}</p>
          <p className="font-display text-xl font-bold tabular-nums">{formatPrice(product.price)}</p>
        </div>
        <BuyButton slug={slug} label="Abhi khareedein" className="shrink-0" />
      </div>
    </div>
  );
}
