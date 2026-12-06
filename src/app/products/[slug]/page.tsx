import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BuyButton } from "@/components/BuyButton";
import { Container } from "@/components/Container";
import { Faq } from "@/components/Faq";
import { TrustLine } from "@/components/home/Hero";
import { IncludedList } from "@/components/IncludedList";
import { NotifyMe } from "@/components/NotifyMe";
import { PixelEvent } from "@/components/PixelEvent";
import { PriceTag } from "@/components/PriceTag";
import { ProductCover } from "@/components/ProductCover";
import { StickyBuyBar } from "@/components/StickyBuyBar";
import { homeFaqs } from "@/data/content";
import { formatPrice, getProduct, products, type Product } from "@/data/products";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const price = product.price !== null ? ` ${formatPrice(product.price)}.` : "";
  return pageMetadata({
    title: product.name,
    description: `${product.tagline}${price} ${product.format}.`,
    path: `/products/${product.slug}`,
  });
}

const sharedFaqs = homeFaqs.filter((f) => /therapy|File kaise|Refund/.test(f.q));

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <Container className="pt-8 pb-16 sm:pt-12 sm:pb-24">
      <div className="h-11" aria-busy="true" />
      <div className="mt-6 grid gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-14 lg:gap-20">
        <div className="mx-auto aspect-[5/7] w-full max-w-[18rem] animate-pulse rounded-xl bg-navy-raised md:max-w-none" />
        <div className="space-y-5">
          <div className="h-12 w-4/5 animate-pulse rounded-lg bg-navy-raised" />
          <div className="h-6 w-3/5 animate-pulse rounded-lg bg-navy-raised" />
          <div className="h-44 animate-pulse rounded-2xl bg-navy-raised" />
        </div>
      </div>
    </Container>
  );
}

async function ProductDetail({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const live = product.status === "live";
  const pair = product.pairsWith ? getProduct(product.pairsWith) : undefined;
  const facts = [
    { label: "Format", value: product.format },
    { label: "Pages", value: product.pages },
    { label: "Languages", value: product.languages.join(", ") },
  ];

  return (
    <>
      <Container className="pt-8 pb-16 sm:pt-12 sm:pb-24">
        <nav aria-label="Breadcrumb" className="text-sm text-mist">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/products" className="inline-flex min-h-11 items-center hover:text-cream hover:underline">
                Products
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-cream">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="mt-6 grid gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-14 lg:gap-20">
          <div className="mx-auto w-full max-w-[18rem] md:max-w-none">
            <ProductCover
              product={product}
              preload
              intro
              sizes="(min-width: 768px) 380px, 70vw"
              className="-rotate-1 md:sticky md:top-24"
            />
          </div>

          <div>
            <h1 className="text-[clamp(2.1rem,3.8vw+1rem,3.5rem)] font-extrabold">{product.name}</h1>
            <p className="mt-4 text-lg text-mist sm:text-xl">{product.tagline}</p>

            <div id="buy-box" className="mt-8 overflow-hidden rounded-2xl border border-navy-line bg-navy-raised p-5 sm:p-6">
              <PriceTag product={product} size="lg" />
              {live ? (
                <div className="mt-5 flex flex-col items-start gap-3">
                  <BuyButton variant="star" slug={product.slug} className="w-full sm:w-auto" />
                  <TrustLine className="text-mist" />
                </div>
              ) : (
                <div className="mt-5">
                  <p className="mb-5 text-mist">Abhi kharidne ke liye available nahi hai. Release date abhi tay nahi hai.</p>
                  <NotifyMe subject={product.notifySubject ?? `Notify me: ${product.name}`} supportEmail={site.supportEmail} tone="navy" />
                </div>
              )}
            </div>

            <dl className="mt-8 grid gap-x-6 gap-y-4 sm:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-sm text-mist">{fact.label}</dt>
                  <dd className="font-semibold">{fact.value}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-8 max-w-[65ch] text-lg">{product.description}</p>

            <section aria-labelledby="included" className="on-cream mt-10 rounded-2xl bg-cream p-6 sm:p-8">
              <h2 id="included" className="text-2xl font-bold">
                {live ? "Aapko kya milega" : "Kya hone wala hai"}
              </h2>
              <IncludedList items={product.includes} className="mt-5 text-lg" />
            </section>

            <section aria-labelledby="who-for" className="mt-12">
              <h2 id="who-for" className="text-2xl font-bold">
                Kiske liye hai
              </h2>
              <IncludedList items={product.whoFor} className="mt-5 text-lg" />
            </section>

            {pair && <PairBox product={pair} />}

            <section aria-labelledby="product-faq" className="mt-14">
              <h2 id="product-faq" className="mb-4 text-2xl font-bold">
                Sawaal
              </h2>
              <Faq items={live ? [...product.faqs, ...sharedFaqs] : product.faqs} />
            </section>
          </div>
        </div>
      </Container>
      {live && <StickyBuyBar slug={product.slug} afterId="buy-box" />}
      <PixelEvent event="ViewContent" slug={product.slug} />
    </>
  );
}

function PairBox({ product }: { product: Product }) {
  return (
    <section aria-labelledby="pair-title" className="mt-12 rounded-2xl border border-dashed border-mist/40 p-5 sm:p-6">
      <h2 id="pair-title" className="text-xl font-bold">
        Frequently bought together
      </h2>
      <div className="mt-5 flex gap-5">
        <Link href={`/products/${product.slug}`} tabIndex={-1} aria-hidden="true" className="w-20 shrink-0 sm:w-24">
          <ProductCover product={product} sizes="96px" />
        </Link>
        <div className="min-w-0">
          <h3 className="text-lg font-bold">
            <Link href={`/products/${product.slug}`} className="hover:underline">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 text-mist">{product.tagline}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
            <PriceTag product={product} />
            <BuyButton slug={product.slug} label="Buy now" />
          </div>
          <p className="mt-2 text-sm text-mist">Iska payment alag hota hai.</p>
        </div>
      </div>
    </section>
  );
}
