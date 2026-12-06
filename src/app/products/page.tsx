import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { ProductsListEvent } from "@/components/PixelEvent";
import { ProductGrid } from "@/components/ProductGrid";
import { comingSoonProducts, liveProducts } from "@/data/products";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Products",
  description: "Bina Chillaye Parenting ke saare digital guides aur printables. Instant PDF download.",
  path: "/products",
});

export default function ProductsPage() {
  return (
    <Container className="py-14 sm:py-20">
      <h1 className="text-[clamp(2.25rem,4.5vw+1rem,4rem)] font-extrabold">Products</h1>
      <p className="mt-4 max-w-xl text-lg text-mist">
        Sab digital PDFs hain. Payment ke turant baad download page khulta hai.
      </p>

      <section aria-labelledby="available" className="mt-14">
        <h2 id="available" className="mb-6 text-2xl font-bold sm:text-3xl">
          Available now
        </h2>
        <ProductGrid items={liveProducts} />
      </section>

      {comingSoonProducts.length > 0 && (
        <section aria-labelledby="coming-soon" className="mt-16">
          <h2 id="coming-soon" className="mb-6 text-2xl font-bold sm:text-3xl">
            Coming soon
          </h2>
          <ProductGrid items={comingSoonProducts} />
        </section>
      )}
      <ProductsListEvent />
    </Container>
  );
}
