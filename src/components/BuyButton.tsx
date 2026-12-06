"use client";

import { ArrowRight } from "lucide-react";
import { formatPrice, getProduct } from "@/data/products";
import { openCheckout } from "@/lib/checkout-store";
import { useFinePointer } from "@/lib/useFinePointer";
import StarBorder from "./reactbits/StarBorder";
import { buttonStyles } from "./Button";

type Props = {
  slug: string;
  label?: string;
  variant?: "primary" | "star";
  className?: string;
};

export function BuyButton({ slug, label, variant = "primary", className = "" }: Props) {
  const finePointer = useFinePointer();
  const product = getProduct(slug);
  if (!product || product.status !== "live") return null;

  const text = label ?? `Buy now, ${formatPrice(product.price)}`;
  const onClick = () => openCheckout(product.slug);

  if (variant === "star" && !finePointer) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-full bg-orange px-8 py-3.5 text-lg leading-tight font-bold text-navy shadow-[inset_0_0_0_2px_rgba(11,27,58,0.18),0_10px_30px_-12px_rgba(242,140,40,0.75)] transition-transform duration-200 ease-out active:scale-[0.98] ${className}`}
      >
        <span>{text}</span>
        <ArrowRight aria-hidden="true" className="size-5" />
      </button>
    );
  }

  if (variant === "star") {
    return (
      <StarBorder
        as="button"
        type="button"
        onClick={onClick}
        radius={999}
        thickness={2}
        duration={5}
        glow={0.5}
        hover="lap"
        color="#fff8ec"
        trailColor="#ffd9a8"
        backgroundColor="var(--color-orange)"
        textColor="var(--color-navy)"
        borderColor="rgba(11, 27, 58, 0.18)"
        className={`min-h-14 px-8! text-lg font-bold! shadow-[0_10px_30px_-12px_rgba(242,140,40,0.75)] ${className}`}
      >
        <span>{text}</span>
        <ArrowRight aria-hidden="true" className="size-5" />
      </StarBorder>
    );
  }

  return (
    <button type="button" onClick={onClick} className={`${buttonStyles.primary} cursor-pointer ${className}`}>
      {text}
    </button>
  );
}
