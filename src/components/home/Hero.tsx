import { formatPrice, mainProduct } from "@/data/products";
import { site } from "@/lib/site";
import { BuyButton } from "../BuyButton";
import { Container } from "../Container";
import { ProductCover } from "../ProductCover";

export function TrustLine({ className = "" }: { className?: string }) {
  return (
    <p className={`text-[0.9rem] ${className}`}>
      Instant PDF download · {site.refundDays}-day refund · UPI, cards, netbanking
    </p>
  );
}

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 right-[-30%] size-[44rem] rounded-full bg-[radial-gradient(circle,rgba(242,140,40,0.17),transparent_62%)] lg:right-[-8%]"
      />
      <Container className="relative grid items-center gap-14 pt-10 pb-20 sm:pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10 lg:pt-20 lg:pb-28">
        <div>
          <h1
            id="hero-title"
            className="text-[clamp(2.75rem,6.4vw+0.9rem,5.25rem)] leading-[0.96] font-extrabold tracking-[-0.035em]"
          >
            Homework ki ladai band. <span className="text-orange">Bina chillaye.</span>
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg text-mist sm:text-xl">
            Roz ki 10 homework situations, aur har ek mein bolne ke exact words. Phone pe ek baar mein padhiye, aaj
            raat se try kijiye.
          </p>
          <div id="hero-cta" className="mt-9 flex flex-col items-start gap-4">
            <BuyButton
              variant="star"
              slug={mainProduct.slug}
              label={`Abhi padhna shuru karein, ${formatPrice(mainProduct.price)}`}
              className="w-full sm:w-auto"
            />
            <TrustLine className="text-mist" />
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[22rem] pb-16 sm:max-w-sm lg:max-w-none lg:pb-20">
          <ProductCover
            product={mainProduct}
            preload
            intro
            sizes="(min-width: 1024px) 320px, 65vw"
            className="ml-auto w-[74%] rotate-[2.5deg]"
          />
          <figure className="on-cream animate-rise absolute bottom-0 left-0 w-[82%] rounded-2xl bg-cream p-4 shadow-[0_22px_44px_-18px_rgba(0,0,0,0.7)] [animation-delay:250ms] sm:p-5">
            <figcaption className="sr-only">Guide se ek example</figcaption>
            <p className="text-[0.8rem] font-semibold text-ink-soft">Jo hum sab bol dete hain</p>
            <p className="voice mt-1 text-ink-soft line-through decoration-orange decoration-2">
              “Kitni baar bolun, baith ke padho!”
            </p>
            <p className="mt-3 text-[0.8rem] font-semibold text-mint-deep">Iski jagah</p>
            <p className="voice mt-1 text-lg leading-snug sm:text-xl">“Chalo, pehla sawaal saath mein karte hain.”</p>
          </figure>
        </div>
      </Container>
    </section>
  );
}
