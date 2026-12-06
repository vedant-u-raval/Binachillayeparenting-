import { formatPrice, mainProduct } from "@/data/products";
import { BuyButton } from "../BuyButton";
import { Container } from "../Container";
import { ProductCover } from "../ProductCover";
import { TrustLine } from "./Hero";

export function FinalCta() {
  return (
    <section aria-labelledby="final-title" className="py-16 sm:py-24">
      <Container>
        <div className="on-cream grid items-center gap-10 overflow-hidden rounded-3xl bg-cream px-6 py-12 sm:px-12 md:grid-cols-[1fr_auto] md:py-16">
          <div className="max-w-xl">
            <h2 id="final-title" className="text-[clamp(2rem,3.6vw+1rem,3.5rem)] font-extrabold">
              Aaj raat ka homework, thoda shaant.
            </h2>
            <p className="mt-4 text-lg text-ink-soft">
              {mainProduct.name}. {mainProduct.languages.join(" aur ")}, dono PDFs. Ek baar {formatPrice(mainProduct.price)},
              hamesha aapke phone mein.
            </p>
            <div className="mt-8 flex flex-col items-start gap-4">
              <BuyButton
                variant="star"
                slug={mainProduct.slug}
                label={`Abhi padhna shuru karein, ${formatPrice(mainProduct.price)}`}
                className="w-full sm:w-auto"
              />
              <TrustLine className="text-ink-soft" />
            </div>
          </div>
          <ProductCover
            product={mainProduct}
            sizes="220px"
            className="mx-auto hidden w-52 rotate-3 md:block"
          />
        </div>
      </Container>
    </section>
  );
}
