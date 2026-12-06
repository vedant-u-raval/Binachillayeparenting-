import { Faq } from "@/components/Faq";
import { About } from "@/components/home/About";
import { FinalCta } from "@/components/home/FinalCta";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Inside } from "@/components/home/Inside";
import { PainPoints } from "@/components/home/PainPoints";
import { SamplePage } from "@/components/home/SamplePage";
import { WhoFor } from "@/components/home/WhoFor";
import { ProductGrid } from "@/components/ProductGrid";
import { Section } from "@/components/Section";
import { StickyBuyBar } from "@/components/StickyBuyBar";
import { homeFaqs } from "@/data/content";
import { mainProduct, products } from "@/data/products";

export default function Home() {
  return (
    <>
      <Hero />
      <PainPoints />
      <Inside />
      <SamplePage />
      <Section
        id="products"
        title="Products"
        intro="Sab digital PDFs hain. Payment ke turant baad download, koi shipping nahi."
      >
        <ProductGrid items={products} />
      </Section>
      <HowItWorks />
      <WhoFor />
      <About />
      <Section id="faq" title="Aapke sawaal">
        <div className="max-w-3xl">
          <Faq items={homeFaqs} />
        </div>
      </Section>
      <FinalCta />
      <StickyBuyBar slug={mainProduct.slug} afterId="hero-cta" />
    </>
  );
}
