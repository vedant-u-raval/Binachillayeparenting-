import Link from "next/link";
import type { Product } from "@/data/products";
import { BuyButton } from "./BuyButton";
import { buttonStyles } from "./Button";
import { IncludedList } from "./IncludedList";
import { PriceTag } from "./PriceTag";
import { ProductCover } from "./ProductCover";

export function ProductCard({ product }: { product: Product }) {
  const href = `/products/${product.slug}`;
  const live = product.status === "live";
  return (
    <article className="on-cream flex h-full flex-col overflow-hidden rounded-2xl bg-cream">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="flex aspect-[4/3] items-center justify-center bg-cream-deep"
      >
        <ProductCover
          product={product}
          sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 55vw"
          className="h-[80%] -rotate-2 transition-transform duration-500 ease-[var(--ease-out-expo)] hover:rotate-0"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-bold sm:text-[1.375rem]">
            <Link href={href} className="hover:underline">
              {product.name}
            </Link>
          </h3>
          {product.type === "add-on" && (
            <span className="mt-1 shrink-0 rounded-full border border-ink/20 px-2.5 py-0.5 text-xs font-semibold">
              Add-on
            </span>
          )}
        </div>
        <p className="mt-2 text-ink-soft">{product.tagline}</p>
        <IncludedList items={product.includes.slice(0, 3)} compact className="mt-4 text-[0.95rem]" />
        <div className="mt-auto pt-6">
          <PriceTag product={product} />
          <div className="mt-4 flex flex-wrap gap-2">
            {live ? (
              <>
                <BuyButton slug={product.slug} label="Buy now" className="flex-1" />
                <Link href={href} className={`${buttonStyles["secondary-cream"]} flex-1`}>
                  View details
                </Link>
              </>
            ) : (
              <Link href={href} className={`${buttonStyles["secondary-cream"]} w-full`}>
                View details
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
