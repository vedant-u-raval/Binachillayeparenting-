import { formatPrice, type Product } from "@/data/products";

export function PriceTag({
  product,
  size = "md",
}: {
  product: Pick<Product, "price" | "mrp" | "status">;
  size?: "md" | "lg";
}) {
  if (product.status === "coming-soon" || product.price === null) {
    return (
      <span className="inline-flex items-center rounded-full bg-navy px-3 py-1 text-sm font-semibold text-cream">
        Coming soon
      </span>
    );
  }
  return (
    <span className="inline-flex items-baseline gap-2">
      <span
        className={`font-display font-bold tracking-tight tabular-nums ${size === "lg" ? "text-4xl" : "text-2xl"}`}
      >
        {formatPrice(product.price)}
      </span>
      {product.mrp && product.mrp > product.price && (
        <s className="text-base text-current opacity-70">{formatPrice(product.mrp)}</s>
      )}
    </span>
  );
}
